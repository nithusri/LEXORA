# Authentication Architecture — Lexora MVP

## Overview

Lexora MVP implements a **custom session-based authentication system** using JWTs stored in HTTP-only cookies, backed by a PostgreSQL database via Prisma ORM. The system is built entirely on Node.js built-in modules (`crypto`) with no external auth libraries.

---

## Technology Stack

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Password Hashing | PBKDF2-SHA512 (Node `crypto`) | No native addons, NIST-approved, zero install issues |
| Session Tokens | HMAC-SHA256 JWT (custom, Node `crypto`) | Full control, no library surface area |
| OTP Generation | `crypto.randomInt` | Cryptographically secure, unbiased |
| OTP Storage | SHA-256 hashed in PostgreSQL | Never store plain OTPs |
| Reset Tokens | 32-byte random + SHA-256 hash | Secure, one-time use |
| Email Delivery | Nodemailer via Gmail SMTP | Pre-configured, production-ready |
| Database | PostgreSQL via Supabase + Prisma ORM | Existing infrastructure |
| Rate Limiting | In-memory sliding window on `globalThis` | Survives hot-module reloads |
| Route Protection | Next.js Middleware (`middleware.ts`) | Server-side, non-bypassable |

---

## Database Schema

### User

```
id              UUID (PK)
email           String (UNIQUE)
name            String?
phone           String?
passwordHash    String?   — PBKDF2-SHA512 with salt
emailVerified   Boolean   — false until OTP confirmed
avatar          String?
role            String    — e.g. "Lawyer"
practice        String    — e.g. "Litigation"
createdAt       DateTime
updatedAt       DateTime
```

### EmailVerification

```
id        UUID (PK)
email     String       — target email
otpHash   String       — SHA-256 of the 6-digit OTP
expiresAt DateTime     — 10 minutes from creation
attempts  Int          — max 5 before lockout
verified  Boolean
createdAt DateTime
```

### PasswordResetToken

```
id        UUID (PK)
userId    String (FK → User)
tokenHash String (UNIQUE)  — SHA-256 of the 64-char token
expiresAt DateTime         — 1 hour from creation
used      Boolean          — one-time use
createdAt DateTime
```

### Session

```
id        UUID (PK)
userId    String (FK → User)
token     String (UNIQUE)   — random 32-byte hex
expiresAt DateTime          — 7 days (or 30 with "Remember Me")
createdAt DateTime
```

### AuditLog

```
id        UUID (PK)
userId    String? (FK → User)
action    String            — register|login|login_failed|logout|email_verified|...
ipAddress String?
userAgent String?
metadata  String?           — JSON serialized extra data
createdAt DateTime
```

---

## Directory Structure

```
lib/server/
├── crypto-utils.ts              — hashPassword, verifyPassword, generateOTP, signJWT, verifyJWT
├── auth-service.ts              — createSessionCookie, validateSessionFromCookie, clearSession
├── email-service.ts             — sendOTPEmail, sendPasswordResetEmail (Nodemailer)
├── otp-service-v2.ts            — sendVerificationOTP, verifyEmailOTP (DB-backed)
├── password-reset-service.ts    — requestPasswordReset, validateResetToken, resetPassword
├── audit-service.ts             — logAuditEvent, getClientIP
├── rate-limiter.ts              — checkRateLimit, clearRateLimit (sliding window)
├── prisma.ts                    — getPrisma() singleton (real + mock DB)
└── repositories/
    ├── user-repository.ts
    ├── otp-repository.ts
    ├── password-reset-repository.ts
    └── session-repository.ts

app/api/auth/
├── register/route.ts
├── login/route.ts
├── logout/route.ts
├── verify-email/route.ts
├── forgot-password/route.ts
├── reset-password/route.ts
├── me/route.ts
├── send-otp/route.ts
└── verify-otp/route.ts

middleware.ts                    — server-side route protection

components/auth/
├── AuthGuard.tsx                — client-side loading gate
├── AuthCard.tsx                 — shared card layout
├── AuthAlert.tsx                — error/success/info/warning alerts
├── OTPInputGroup.tsx            — accessible 6-digit OTP input
└── PasswordStrengthBar.tsx      — real-time password strength

lib/auth-context.tsx             — React context, all API calls
```

---

## Request Flow

### Session Validation (per request)

```
Browser Request
  → middleware.ts reads JWT from cookie
  → verifyJWT() (HMAC-SHA256, no DB)
  → If invalid → redirect /login
  → If valid → NextResponse.next()

Protected API Route
  → reads cookie → validateSessionFromCookie()
  → verifyJWT() + SessionRepository.findByToken()
  → Returns user or 401
```

### Key Design Decisions

1. **Middleware uses JWT-only validation** (no DB) for performance — only a signature check.
2. **API routes use full validation** (JWT + DB session) for security — ensures revoked sessions are rejected.
3. **Passwords use PBKDF2-SHA512** with 100,000 iterations and a 32-byte random salt.
4. **OTPs are SHA-256 hashed** before storage — the plain OTP only exists in memory and email.
5. **Reset tokens are 32-byte random hex** (64 chars), stored as SHA-256 hash — raw token only in the email link.
