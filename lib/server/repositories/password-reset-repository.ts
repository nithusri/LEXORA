import { getPrisma } from "@/lib/server/prisma";

export const PasswordResetRepository = {
  async createToken(userId: string, tokenHash: string, expiresAt: Date) {
    const prisma = getPrisma();
    // Invalidate any existing unused tokens for this user
    await prisma.passwordResetToken.updateMany({
      where: { userId, used: false },
      data: { used: true },
    });
    return prisma.passwordResetToken.create({
      data: { userId, tokenHash, expiresAt, used: false },
    });
  },

  async findByTokenHash(tokenHash: string) {
    const prisma = getPrisma();
    return prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  },

  async markUsed(id: string) {
    const prisma = getPrisma();
    return prisma.passwordResetToken.update({
      where: { id },
      data: { used: true },
    });
  },

  async deleteExpired() {
    const prisma = getPrisma();
    return prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
