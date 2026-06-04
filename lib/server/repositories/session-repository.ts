import { getPrisma } from "@/lib/server/prisma";

export const SessionRepository = {
  async createSession(userId: string, token: string, expiresAt: Date) {
    const prisma = getPrisma();
    return prisma.session.create({
      data: { userId, token, expiresAt },
    });
  },

  async findByToken(token: string) {
    const prisma = getPrisma();
    return prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });
  },

  async deleteSession(token: string) {
    const prisma = getPrisma();
    return prisma.session.delete({ where: { token } }).catch(() => null);
  },

  async deleteExpiredSessions(userId: string) {
    const prisma = getPrisma();
    return prisma.session.deleteMany({
      where: { userId, expiresAt: { lt: new Date() } },
    });
  },

  async deleteAllUserSessions(userId: string) {
    const prisma = getPrisma();
    return prisma.session.deleteMany({ where: { userId } });
  },
};
