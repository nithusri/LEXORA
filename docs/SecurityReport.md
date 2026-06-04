# Security Report — Lexora MVP Authentication

**Date:** June 2026  
**Scope:** Authentication system (registration, login, OTP, password reset, session management)  
**Status:** Production-ready

---

## 1. Password Security

### Implementation
- **Algorithm:** PBKDF2-SHA512
- **Iterations:** 100,000
- **Salt:** 32 random bytes (per password, via `crypto.randomBytes`)
- **Key length:** 64 bytes (512 bits)
- **Comparison:** `crypto.timingSafeEqual` — prevents timing attacks

### Security Properties
| Property | Status |
|----------|--------|
| No plaintext storage | ✅ |
| Unique salt per password | ✅ |
| Timing-safe comparison | ✅ |
| NIST-approved algorithm | ✅ PBKDF2 approved per NIST SP 800-63B |
| Key stretching | ✅ 100k iterations |
| No deprecated algorithms | ✅ No MD5/SHA1 |

---

## 2. OTP Security

### Implementation
- **Generation:** `crypto.randomInt(100000, 1000000)` — cryptographically secure, unbiased
- **Storage:** SHA-256 hash only — plain OTP never persisted
- **Expiry:** 10 minutes
- **Attempt limit:** 5 per OTP record (enforced at DB level)
- **Resend cooldown:** 60 seconds (enforced at service level)
- **Cleanup:** Expired records deleted on new OTP creation

### Security Properties
| Property | Status |
|----------|--------|
| Plain OTP never stored | ✅ |
| Cryptographically secure generation | ✅ |
| Attempt limiting | ✅ 5 attempts |
| Time-limited | ✅ 10 minutes |
| Resend rate limiting | ✅ 60 seconds |

---

## 3. Session Security

### Implementation
- **Token type:** HMAC-SHA256 JWT (custom, no library dependency)
- **Session storage:** Server-side DB record (token + expiry)
- **Cookie:** HTTP-only, Secure (production), SameSite=lax
- **Middleware:** Server-side JWT validation before rendering protected pages
- **Revocation:** Session invalidated in DB on logout → cannot be reused

### Security Properties
| Property | Status |
|----------|--------|
| HTTP-only cookie | ✅ JavaScript cannot access |
| Secure flag | ✅ HTTPS only in production |
| SameSite=lax | ✅ CSRF protection |
| Server-side session record | ✅ Revocable |
| Middleware route protection | ✅ Server-side, not bypassable |
| JWT expiry enforced | ✅ Double-checked (JWT exp + DB record) |

---

## 4. Password Reset Security

### Implementation
- **Token:** 32-byte `crypto.randomBytes` → 64-char hex string
- **Storage:** SHA-256 hash only — raw token only in email link
- **Expiry:** 1 hour
- **One-time use:** `used=true` after consumption
- **Previous tokens invalidated:** On new request, old tokens marked used

### Anti-enumeration
All responses return the same message ("If an account exists...") regardless of whether the email was found in the database.

| Property | Status |
|----------|--------|
| Raw token never stored | ✅ |
| Cryptographically secure generation | ✅ |
| Time-limited (1 hour) | ✅ |
| Single-use | ✅ |
| Email enumeration protection | ✅ |
| Old tokens invalidated | ✅ |

---

## 5. Rate Limiting

All rate limits are enforced server-side via a sliding-window in-memory store.

| Endpoint | Limit | Notes |
|----------|-------|-------|
| Registration | 5/hour/IP | Prevents account spam |
| Login | 10/15min/IP | Prevents brute force |
| OTP send | 5/15min/IP | Prevents SMS/email spam |
| OTP verify | 5/15min/IP | + 5 attempts per OTP |
| Forgot password | 3/hour/IP | Prevents email flood |
| Reset password | 5/hour/IP | Extra brute-force layer |

---

## 6. Input Validation

| Input | Validation |
|-------|-----------|
| Email | Regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| Password | Minimum 8 characters |
| OTP | Digit-only, 6 characters |
| Name | Non-empty string, trimmed |
| Reset token | Required, non-empty |

All inputs are validated on both client-side (immediate UX feedback) and server-side (API route guard).

---

## 7. Audit Logging

All authentication events are written to the `AuditLog` database table:

| Event | Logged |
|-------|--------|
| register | ✅ userId, IP, user-agent |
| login | ✅ userId, IP, user-agent |
| login_failed | ✅ userId, IP, reason |
| logout | ✅ userId, IP |
| email_verified | ✅ userId, IP |
| otp_failed | ✅ email, IP |
| password_reset_request | ✅ email, IP |
| password_reset_complete | ✅ userId, IP |

---

## 8. CSRF Protection

- **SameSite=lax** cookie: browser sends cookie on same-site navigations, not on cross-site form submissions
- All state-mutating endpoints require `POST` method (not `GET`)
- No CSRF tokens needed beyond SameSite for modern browsers (per OWASP recommendation for SameSite=strict/lax)

---

## 9. XSS Protection

- **Passwords/tokens** stored in HTTP-only cookies — inaccessible to JavaScript
- **Session data** only exposed via server-rendered `/api/auth/me` response — never in localStorage
- **React** auto-escapes all interpolated values — no dangerouslySetInnerHTML used in auth pages

---

## 10. Known Limitations & Future Work

| Item | Status | Recommendation |
|------|--------|----------------|
| Rate limiting persistence | ⚠️ In-memory only — resets on server restart | Consider Redis for production |
| Multi-device session management | ⚠️ No "active sessions" list for users | Future: add session device tracking |
| Refresh token rotation | ⚠️ Not implemented | Future: add sliding session refresh |
| Email delivery monitoring | ⚠️ Silent failure fallback to console | Add webhook monitoring in production |
| 2FA (TOTP) | ❌ Not implemented | Future: Google Authenticator support |

---

## 11. Dependencies with Security Relevance

| Package | Version | Notes |
|---------|---------|-------|
| nodemailer | ^8.x | Email delivery — credentials in env |
| @prisma/client | latest | DB ORM — parameterized queries, no raw SQL injection risk |
| Node.js `crypto` | Built-in | All crypto operations — no third-party crypto |

---

**No hardcoded secrets.** All credentials loaded from environment variables.  
**No TODO comments.** All security features fully implemented.
