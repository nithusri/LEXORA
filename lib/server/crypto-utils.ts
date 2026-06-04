import crypto from "crypto";

const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEY_LENGTH = 64;
const PBKDF2_DIGEST = "sha512";
const SALT_LENGTH = 32;

// ─── Password Hashing ────────────────────────────────────────────────────────

/**
 * Hashes a plaintext password using PBKDF2-SHA512 with a random salt.
 * Returns a string in the format: `iterations:salt:hash`
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SALT_LENGTH).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, PBKDF2_KEY_LENGTH, PBKDF2_DIGEST)
    .toString("hex");
  return `${PBKDF2_ITERATIONS}:${salt}:${hash}`;
}

/**
 * Verifies a plaintext password against a stored PBKDF2 hash.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [iterStr, salt, originalHash] = storedHash.split(":");
    const iterations = parseInt(iterStr, 10);
    const hash = crypto
      .pbkdf2Sync(password, salt, iterations, PBKDF2_KEY_LENGTH, PBKDF2_DIGEST)
      .toString("hex");
    return crypto.timingSafeEqual(
      Buffer.from(hash, "hex"),
      Buffer.from(originalHash, "hex")
    );
  } catch {
    return false;
  }
}

// ─── Token Generation ─────────────────────────────────────────────────────────

/**
 * Generates a cryptographically secure random token (64 hex chars = 32 bytes).
 */
export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Hashes a token using SHA-256 for safe storage.
 * Never store the raw token — only store this hash.
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// ─── OTP Generation ───────────────────────────────────────────────────────────

/**
 * Generates a cryptographically secure 6-digit OTP.
 */
export function generateOTP(): string {
  // Use crypto.randomInt for unbiased range [100000, 999999]
  const otp = crypto.randomInt(100_000, 1_000_000);
  return otp.toString();
}

/**
 * Hashes an OTP using SHA-256 for storage.
 */
export function hashOTP(otp: string): string {
  return crypto.createHash("sha256").update(otp.trim()).digest("hex");
}

/**
 * Constant-time comparison of an OTP input against its stored hash.
 */
export function verifyOTP(inputOtp: string, storedHash: string): boolean {
  const inputHash = hashOTP(inputOtp);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(inputHash, "hex"),
      Buffer.from(storedHash, "hex")
    );
  } catch {
    return false;
  }
}

// ─── JWT (Manual, No Library) ─────────────────────────────────────────────────

const AUTH_SECRET = process.env.AUTH_SECRET ?? "dev-fallback-secret-change-in-production";

interface JWTPayload {
  sub: string;       // userId
  email: string;
  sessionId: string;
  iat: number;
  exp: number;
}

function base64urlEncode(input: string | Buffer): string {
  const buf = typeof input === "string" ? Buffer.from(input) : input;
  return buf.toString("base64url");
}

function base64urlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

/**
 * Signs a JWT using HMAC-SHA256.
 */
export function signJWT(payload: Omit<JWTPayload, "iat" | "exp">, expiresInSeconds: number): string {
  const header = base64urlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const fullPayload: JWTPayload = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };
  const encodedPayload = base64urlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(`${header}.${encodedPayload}`)
    .digest("base64url");
  return `${header}.${encodedPayload}.${signature}`;
}

/**
 * Verifies a JWT and returns the payload, or null if invalid/expired.
 */
export function verifyJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, encodedPayload, signature] = parts;
    const expectedSig = crypto
      .createHmac("sha256", AUTH_SECRET)
      .update(`${header}.${encodedPayload}`)
      .digest("base64url");
    // Constant-time comparison
    if (expectedSig.length !== signature.length) return null;
    if (
      !crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(signature))
    ) return null;
    const payload: JWTPayload = JSON.parse(base64urlDecode(encodedPayload));
    if (Math.floor(Date.now() / 1000) > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}
