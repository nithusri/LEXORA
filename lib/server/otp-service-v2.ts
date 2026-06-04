import { generateOTP, hashOTP, verifyOTP } from "@/lib/server/crypto-utils";
import { sendOTPEmail } from "@/lib/server/email-service";
import { OTPRepository } from "@/lib/server/repositories/otp-repository";

const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;

export interface OTPResult {
  success: boolean;
  message: string;
}

/**
 * Generates, hashes, stores in DB, and emails an OTP for a given email address.
 * Enforces a 60-second resend cooldown.
 */
export async function sendVerificationOTP(email: string, purpose?: string): Promise<OTPResult> {
  const normalizedEmail = email.toLowerCase().trim();

  // Enforce resend cooldown
  const latest = await OTPRepository.findLatestOTP(normalizedEmail);
  if (latest && !latest.verified) {
    const secondsSinceCreated = (Date.now() - new Date(latest.createdAt).getTime()) / 1000;
    if (secondsSinceCreated < RESEND_COOLDOWN_SECONDS) {
      const remaining = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSinceCreated);
      return { success: false, message: `Please wait ${remaining} seconds before requesting a new OTP.` };
    }
  }

  const otp = generateOTP();
  const otpHash = hashOTP(otp);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await OTPRepository.createOTP(normalizedEmail, otpHash, expiresAt);

  // Log to console for development fallback
  console.log(`\n${"=".repeat(50)}`);
  console.log(`  LEXORA OTP for ${normalizedEmail}: ${otp}`);
  console.log(`  Expires: ${expiresAt.toLocaleTimeString()}`);
  console.log(`${"=".repeat(50)}\n`);

  try {
    await sendOTPEmail(normalizedEmail, otp, purpose);
    return { success: true, message: "OTP sent to your email." };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[OTP Email Error]", errMsg);
    return { success: true, message: "OTP sent (check console if email fails in dev mode)." };
  }
}

/**
 * Verifies an OTP submitted by the user against the DB-stored hash.
 * Increments attempt count and blocks after 5 failed attempts.
 */
export async function verifyEmailOTP(email: string, inputOtp: string): Promise<OTPResult> {
  const normalizedEmail = email.toLowerCase().trim();
  const record = await OTPRepository.findActiveOTP(normalizedEmail);

  if (!record) {
    return { success: false, message: "No active OTP found. Please request a new one." };
  }

  if (OTPRepository.isMaxAttempts(record.attempts)) {
    return { success: false, message: "Too many failed attempts. Please request a new OTP." };
  }

  const isValid = verifyOTP(inputOtp, record.otpHash);

  if (!isValid) {
    await OTPRepository.incrementAttempts(record.id);
    const attemptsLeft = 5 - (record.attempts + 1);
    return {
      success: false,
      message: attemptsLeft > 0
        ? `Invalid OTP. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} remaining.`
        : "Too many failed attempts. Please request a new OTP.",
    };
  }

  await OTPRepository.markVerified(record.id);
  return { success: true, message: "Email verified successfully." };
}
