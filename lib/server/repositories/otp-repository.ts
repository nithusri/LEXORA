import { getPrisma } from "@/lib/server/prisma";

const MAX_ATTEMPTS = 5;

export const OTPRepository = {
  /**
   * Creates a new OTP record, deleting any previous unverified record for the same email.
   */
  async createOTP(email: string, otpHash: string, expiresAt: Date) {
    const prisma = getPrisma();
    const normalizedEmail = email.toLowerCase().trim();
    // Remove any existing OTPs for this email
    await prisma.emailVerification.deleteMany({
      where: { email: normalizedEmail, verified: false },
    });
    return prisma.emailVerification.create({
      data: {
        email: normalizedEmail,
        otpHash,
        expiresAt,
        attempts: 0,
        verified: false,
      },
    });
  },

  /**
   * Finds the most recent unverified, non-expired OTP for an email.
   */
  async findActiveOTP(email: string) {
    const prisma = getPrisma();
    return prisma.emailVerification.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        verified: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  /**
   * Finds the most recent OTP record regardless of expiry (used to enforce cooldown).
   */
  async findLatestOTP(email: string) {
    const prisma = getPrisma();
    return prisma.emailVerification.findFirst({
      where: { email: email.toLowerCase().trim() },
      orderBy: { createdAt: "desc" },
    });
  },

  async incrementAttempts(id: string) {
    const prisma = getPrisma();
    return prisma.emailVerification.update({
      where: { id },
      data: { attempts: { increment: 1 } },
    });
  },

  async markVerified(id: string) {
    const prisma = getPrisma();
    return prisma.emailVerification.update({
      where: { id },
      data: { verified: true },
    });
  },

  async deleteExpired() {
    const prisma = getPrisma();
    return prisma.emailVerification.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },

  isMaxAttempts(attempts: number): boolean {
    return attempts >= MAX_ATTEMPTS;
  },
};
