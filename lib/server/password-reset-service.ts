import { generateSecureToken, hashToken } from "@/lib/server/crypto-utils";
import { sendPasswordResetEmail } from "@/lib/server/email-service";
import { PasswordResetRepository } from "@/lib/server/repositories/password-reset-repository";
import { UserRepository } from "@/lib/server/repositories/user-repository";

const RESET_TOKEN_EXPIRY_HOURS = 1;

export interface ResetResult {
  success: boolean;
  message: string;
}

/**
 * Generates a secure password reset token and sends it via email.
 * Always returns success to prevent email enumeration.
 */
export async function requestPasswordReset(email: string): Promise<ResetResult> {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await UserRepository.findByEmail(normalizedEmail);

  // Always succeed to prevent email enumeration attacks
  if (!user) {
    return { success: true, message: "If an account exists, a reset link has been sent." };
  }

  const token = generateSecureToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  await PasswordResetRepository.createToken(user.id, tokenHash, expiresAt);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const resetLink = `${baseUrl}/reset-password?token=${token}`;

  console.log(`[PASSWORD RESET] Token for ${email}: ${token}`);
  console.log(`[PASSWORD RESET] Link: ${resetLink}`);

  try {
    await sendPasswordResetEmail(normalizedEmail, resetLink, user.name ?? undefined);
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[Password Reset Email Error]", errMsg);
  }

  return { success: true, message: "If an account exists, a reset link has been sent." };
}

/**
 * Validates a reset token without marking it as used.
 */
export async function validateResetToken(token: string): Promise<{ valid: boolean; userId?: string }> {
  const tokenHash = hashToken(token);
  const record = await PasswordResetRepository.findByTokenHash(tokenHash);

  if (!record) return { valid: false };
  if (record.used) return { valid: false };
  if (new Date() > record.expiresAt) return { valid: false };

  return { valid: true, userId: record.userId };
}

/**
 * Resets a user's password after validating the reset token.
 */
export async function resetPassword(
  token: string,
  newPasswordHash: string
): Promise<ResetResult> {
  const { valid, userId } = await validateResetToken(token);

  if (!valid || !userId) {
    return { success: false, message: "This reset link is invalid or has expired." };
  }

  const tokenHash = hashToken(token);
  const record = await PasswordResetRepository.findByTokenHash(tokenHash);
  if (!record) return { success: false, message: "Reset token not found." };

  await UserRepository.updatePassword(userId, newPasswordHash);
  await PasswordResetRepository.markUsed(record.id);

  return { success: true, message: "Password updated successfully." };
}
