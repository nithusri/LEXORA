import { signJWT, verifyJWT, generateSecureToken } from "@/lib/server/crypto-utils";
import { SessionRepository } from "@/lib/server/repositories/session-repository";
import { UserRepository } from "@/lib/server/repositories/user-repository";
import { NextResponse } from "next/server";

export const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "lexora_session";
const TOKEN_EXPIRY_DAYS = parseInt(process.env.AUTH_TOKEN_EXPIRY_DAYS ?? "7", 10);
const REMEMBER_ME_DAYS = 30;

/**
 * Creates a server-side session in the DB and sets the JWT cookie on the response.
 */
export async function createSessionCookie(
  response: NextResponse,
  userId: string,
  email: string,
  rememberMe = false
): Promise<string> {
  const expiryDays = rememberMe ? REMEMBER_ME_DAYS : TOKEN_EXPIRY_DAYS;
  const expirySeconds = expiryDays * 24 * 60 * 60;
  const expiresAt = new Date(Date.now() + expirySeconds * 1000);

  // Create a DB session record with a random token
  const sessionToken = generateSecureToken();
  await SessionRepository.createSession(userId, sessionToken, expiresAt);

  // Sign a JWT containing the session token (not the full payload)
  const jwt = signJWT({ sub: userId, email, sessionId: sessionToken }, expirySeconds);

  response.cookies.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: expirySeconds,
    path: "/",
  });

  return jwt;
}

/**
 * Validates a JWT from the cookie and checks the DB session record.
 * Returns the user if the session is valid.
 */
export async function validateSessionFromCookie(cookieValue: string) {
  const payload = verifyJWT(cookieValue);
  if (!payload) return null;

  const dbSession = await SessionRepository.findByToken(payload.sessionId);
  if (!dbSession) return null;
  if (new Date() > dbSession.expiresAt) {
    await SessionRepository.deleteSession(payload.sessionId);
    return null;
  }

  return dbSession.user;
}

/**
 * Clears the session cookie and invalidates the DB session.
 */
export async function clearSession(response: NextResponse, cookieValue: string): Promise<void> {
  const payload = verifyJWT(cookieValue);
  if (payload?.sessionId) {
    await SessionRepository.deleteSession(payload.sessionId);
  }
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

/**
 * Validates the JWT for use in middleware (no DB call — fast path).
 * For full validation with DB session check, use `validateSessionFromCookie`.
 */
export function validateJWTOnly(cookieValue: string) {
  return verifyJWT(cookieValue);
}

export { UserRepository };
