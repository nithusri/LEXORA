import { getPrisma } from "@/lib/server/prisma";

export interface CreateUserInput {
  id?: string;
  email: string;
  name?: string;
  phone?: string;
  passwordHash?: string;
  role?: string;
  practice?: string;
}

export const UserRepository = {
  async findByEmail(email: string) {
    const prisma = getPrisma();
    return prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  },

  async findById(id: string) {
    const prisma = getPrisma();
    return prisma.user.findUnique({ where: { id } });
  },

  async create(data: CreateUserInput) {
    const prisma = getPrisma();
    return prisma.user.create({
      data: {
        id: data.id ?? undefined,
        email: data.email.toLowerCase().trim(),
        name: data.name,
        phone: data.phone,
        passwordHash: data.passwordHash,
        role: data.role ?? "Advocate",
        practice: data.practice ?? "Criminal Law",
        emailVerified: false,
      },
    });
  },

  async upsert(data: CreateUserInput) {
    const prisma = getPrisma();
    const email = data.email.toLowerCase().trim();
    return prisma.user.upsert({
      where: { email },
      update: {
        name: data.name,
        phone: data.phone,
        role: data.role,
        practice: data.practice,
      },
      create: {
        id: data.id ?? undefined,
        email,
        name: data.name,
        phone: data.phone,
        passwordHash: data.passwordHash,
        role: data.role ?? "Advocate",
        practice: data.practice ?? "Criminal Law",
        emailVerified: false,
      },
    });
  },

  async markEmailVerified(userId: string) {
    const prisma = getPrisma();
    return prisma.user.update({
      where: { id: userId },
      data: { emailVerified: true },
    });
  },

  async updatePassword(userId: string, passwordHash: string) {
    const prisma = getPrisma();
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  },

  async updateProfile(userId: string, data: Partial<{ name: string; phone: string; role: string; practice: string; avatar: string }>) {
    const prisma = getPrisma();
    return prisma.user.update({ where: { id: userId }, data });
  },
};
