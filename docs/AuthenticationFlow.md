# Authentication Flow — Lexora MVP

## 1. Registration Flow

```
User fills /signup form
  ↓
POST /api/auth/register
  ├── Rate limit: 5 requests / hour / IP
  ├── Validate input (name, email, password ≥ 8 chars)
  ├── Check duplicate email → 409 if exists
  ├── hashPassword(password) → PBKDF2-SHA512 with salt
  ├── UserRepository.create() → User in DB
  └── sendVerificationOTP(email)
        ├── generateOTP() → 6-digit via crypto.randomInt
        ├── hashOTP(otp) → SHA-256
        ├── OTPRepository.createOTP() → store hash in DB
        └── sendOTPEmail() → Nodemailer → Gmail SMTP

User receives OTP email
  ↓
User enters 6-digit OTP on /signup (step: "otp")
  ↓
POST /api/auth/verify-otp
  ├── Rate limit: 5 attempts / 15 min / IP
  ├── OTPRepository.findActiveOTP(email) → get record
  ├── Check expiry (10 minutes)
  ├── Check attempts (max 5)
  ├── verifyOTP(input, storedHash) → constant-time compare
  ├── OTPRepository.markVerified(id)
  ├── UserRepository.markEmailVerified(userId)
  ├── createSessionCookie() → JWT + DB session
  └── Set HTTP-only cookie "lexora_session"

User redirected → /onboarding (authenticated)
```

---

## 2. Login Flow

```
User fills /login form
  ↓
POST /api/auth/login
  ├── Rate limit: 10 requests / 15 min / IP
  ├── UserRepository.findByEmail(email)
  ├── User not found → "No account found with this email."
  ├── verifyPassword(password, passwordHash) → PBKDF2 constant-time
  ├── Wrong password → "Wrong password. Please try again." [AUDIT LOG]
  └── Valid credentials → return user data (NO session yet)

Frontend receives user → shows OTP step
  ↓
POST /api/auth/send-otp
  ├── Rate limit: 5 / 15 min / IP
  ├── Resend cooldown: 60s check
  ├── sendVerificationOTP(email) → OTP email
  └── Returns success

User enters OTP
  ↓
POST /api/auth/verify-otp (same as registration)
  ├── Verify OTP
  ├── Create session cookie
  └── Redirect → /dashboard
```

---

## 3. Logout Flow

```
User clicks logout (sidebar button)
  ↓
useAuth().logout()
  ↓
POST /api/auth/logout
  ├── Read JWT from cookie
  ├── verifyJWT() → get sessionId
  ├── SessionRepository.deleteSession(sessionId) → DB record deleted
  ├── Set cookie maxAge=0 → clear
  └── logAuditEvent("logout")

Context sets user = null
Router.push("/") → landing page
```

---

## 4. Forgot Password Flow

```
User visits /forgot-password
User enters email
  ↓
POST /api/auth/forgot-password
  ├── Rate limit: 3 / hour / IP
  ├── UserRepository.findByEmail(email)
  ├── If no user → return 200 (no enumeration)
  ├── generateSecureToken() → 32-byte random hex (raw)
  ├── hashToken(token) → SHA-256 (stored in DB)
  ├── PasswordResetRepository.createToken() → DB record
  │     └── Invalidates any previous unused tokens
  └── sendPasswordResetEmail() → link: /reset-password?token=<raw>

User clicks link in email → /reset-password?token=xxx
  ↓
User enters new password
  ↓
POST /api/auth/reset-password
  ├── Rate limit: 5 / hour / IP
  ├── validateResetToken(token) → hashToken → DB lookup
  │     ├── Not found → "Invalid or expired link"
  │     ├── used=true → "Invalid or expired link"
  │     └── expired → "Invalid or expired link"
  ├── hashPassword(newPassword) → PBKDF2
  ├── UserRepository.updatePassword()
  ├── PasswordResetRepository.markUsed()
  └── logAuditEvent("password_reset_complete")

User redirected → /login
```

---

## 5. Session Validation Flow

### Middleware (fast path)
```
Every request to protected route
  ↓
middleware.ts
  ├── Read cookie "lexora_session"
  ├── If missing → redirect /login?redirect=<path>
  ├── validateJWTOnly() → HMAC-SHA256 verify (no DB)
  ├── If invalid → clear cookie + redirect /login
  └── NextResponse.next() → proceed
```

### API Route (full validation)
```
GET /api/auth/me (or any protected API)
  ↓
  ├── Read cookie
  ├── validateSessionFromCookie()
  │     ├── verifyJWT() → check signature + expiry
  │     ├── SessionRepository.findByToken(sessionId) → DB lookup
  │     ├── Check session.expiresAt > now
  │     └── Return user or null
  └── Return user data or 401
```

---

## 6. Rate Limiting Summary

| Endpoint | Limit | Window |
|----------|-------|--------|
| POST /api/auth/register | 5 | 1 hour / IP |
| POST /api/auth/login | 10 | 15 minutes / IP |
| POST /api/auth/send-otp | 5 | 15 minutes / IP |
| POST /api/auth/verify-otp | 5 | 15 minutes / IP |
| POST /api/auth/verify-email | 5 | 15 minutes / IP |
| POST /api/auth/forgot-password | 3 | 1 hour / IP |
| POST /api/auth/reset-password | 5 | 1 hour / IP |
| OTP attempts (per email) | 5 | Until OTP expires |
| OTP resend cooldown | 1 | 60 seconds |

---

## 7. Cookie Properties

| Property | Value |
|----------|-------|
| Name | `lexora_session` |
| HttpOnly | `true` (not accessible to JS) |
| Secure | `true` (production) / `false` (dev) |
| SameSite | `lax` |
| MaxAge (default) | 7 days |
| MaxAge (remember me) | 30 days |
| Path | `/` |
