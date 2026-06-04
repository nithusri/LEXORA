/**
 * Prisma client singleton.
 *
 * Uses a real PrismaClient when DATABASE_URL is configured,
 * and a mock in-memory implementation for local development without a DB.
 *
 * The singleton is stored on `globalThis` to survive Next.js hot-module reloads.
 */

// ─── Mock Types ───────────────────────────────────────────────────────────────

interface MockUser {
  id: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  passwordHash?: string | null;
  emailVerified: boolean;
  avatar?: string | null;
  role: string;
  practice: string;
  createdAt: Date;
  updatedAt: Date;
}

interface MockDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  content?: string | null;
  summary?: string | null;
  status: string;
  userId: string;
  createdAt: Date;
}

interface MockDraft {
  id: string;
  title: string;
  content: string;
  type: string;
  court: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface MockEmailVerification {
  id: string;
  email: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  verified: boolean;
  createdAt: Date;
}

interface MockPasswordResetToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

interface MockSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  user?: MockUser;
}

interface MockAuditLog {
  id: string;
  userId?: string | null;
  action: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: string | null;
  createdAt: Date;
}

// ─── Global Store ─────────────────────────────────────────────────────────────

const globalForMock = global as unknown as {
  mockUsers: MockUser[];
  mockDocuments: MockDocument[];
  mockDrafts: MockDraft[];
  mockEmailVerifications: MockEmailVerification[];
  mockPasswordResetTokens: MockPasswordResetToken[];
  mockSessions: MockSession[];
  mockAuditLogs: MockAuditLog[];
  realPrismaInstance: unknown;
};

if (!globalForMock.mockUsers) globalForMock.mockUsers = [];
if (!globalForMock.mockDocuments) globalForMock.mockDocuments = [];
if (!globalForMock.mockDrafts) globalForMock.mockDrafts = [];
if (!globalForMock.mockEmailVerifications) globalForMock.mockEmailVerifications = [];
if (!globalForMock.mockPasswordResetTokens) globalForMock.mockPasswordResetTokens = [];
if (!globalForMock.mockSessions) globalForMock.mockSessions = [];
if (!globalForMock.mockAuditLogs) globalForMock.mockAuditLogs = [];

// ─── Real Prisma Initialisation ───────────────────────────────────────────────

let realPrisma: unknown = null;

const dbUrl = process.env.DATABASE_URL;
if (dbUrl && !dbUrl.includes("[YOUR_PROJECT_REF]") && dbUrl.trim() !== "") {
  try {
    if (globalForMock.realPrismaInstance) {
      realPrisma = globalForMock.realPrismaInstance;
    } else {
      // Dynamic require prevents Next.js from statically tracing the dependency
      const clientPackage = "@prisma" + "/client";
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PrismaClient } = require(clientPackage);
      realPrisma = new PrismaClient({ datasourceUrl: dbUrl });
      globalForMock.realPrismaInstance = realPrisma;
      console.log("🔒 [DATABASE] Connected to live PostgreSQL/Supabase database.");
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("⚠️ [DATABASE] Prisma Client unavailable, using Mock DB.", msg);
  }
} else {
  console.log("ℹ️ [DATABASE] Running in offline developer mode with in-memory Mock Database.");
}

// ─── Mock Implementation ──────────────────────────────────────────────────────

function uuid(): string {
  return crypto.randomUUID();
}

const mockPrisma = {
  user: {
    findUnique: async (args: { where: { email?: string; id?: string } }) => {
      if (args.where.email) {
        return globalForMock.mockUsers.find((u) => u.email === args.where.email) ?? null;
      }
      if (args.where.id) {
        return globalForMock.mockUsers.find((u) => u.id === args.where.id) ?? null;
      }
      return null;
    },
    create: async (args: { data: Partial<MockUser> }) => {
      const now = new Date();
      const user: MockUser = {
        id: args.data.id ?? uuid(),
        email: args.data.email!,
        name: args.data.name ?? null,
        phone: args.data.phone ?? null,
        passwordHash: args.data.passwordHash ?? null,
        emailVerified: args.data.emailVerified ?? false,
        avatar: args.data.avatar ?? null,
        role: args.data.role ?? "Advocate",
        practice: args.data.practice ?? "Criminal Law",
        createdAt: now,
        updatedAt: now,
      };
      globalForMock.mockUsers.push(user);
      return user;
    },
    update: async (args: { where: { id: string }; data: Partial<MockUser> }) => {
      const user = globalForMock.mockUsers.find((u) => u.id === args.where.id);
      if (!user) throw new Error("User not found");
      Object.assign(user, args.data, { updatedAt: new Date() });
      return user;
    },
    upsert: async (args: {
      where: { email: string };
      update: Partial<MockUser>;
      create: Partial<MockUser>;
    }) => {
      const email = args.where.email;
      let user = globalForMock.mockUsers.find((u) => u.email === email);
      if (user) {
        Object.assign(user, args.update, { updatedAt: new Date() });
      } else {
        const now = new Date();
        user = {
          id: args.create.id ?? uuid(),
          email,
          name: args.create.name ?? null,
          phone: args.create.phone ?? null,
          passwordHash: args.create.passwordHash ?? null,
          emailVerified: args.create.emailVerified ?? false,
          avatar: null,
          role: args.create.role ?? "Advocate",
          practice: args.create.practice ?? "Criminal Law",
          createdAt: now,
          updatedAt: now,
        };
        globalForMock.mockUsers.push(user);
      }
      return user;
    },
  },

  emailVerification: {
    create: async (args: { data: Omit<MockEmailVerification, "id" | "createdAt"> }) => {
      const record: MockEmailVerification = { ...args.data, id: uuid(), createdAt: new Date() };
      globalForMock.mockEmailVerifications.push(record);
      return record;
    },
    findFirst: async (args: {
      where: { email?: string; verified?: boolean; expiresAt?: { gt?: Date } };
      orderBy?: { createdAt?: "asc" | "desc" };
    }) => {
      let records = [...globalForMock.mockEmailVerifications];
      if (args.where.email) records = records.filter((r) => r.email === args.where.email);
      if (args.where.verified !== undefined) records = records.filter((r) => r.verified === args.where.verified);
      if (args.where.expiresAt?.gt) records = records.filter((r) => r.expiresAt > args.where.expiresAt!.gt!);
      if (args.orderBy?.createdAt === "desc") records.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return records[0] ?? null;
    },
    findUnique: async (args: { where: { id: string } }) =>
      globalForMock.mockEmailVerifications.find((r) => r.id === args.where.id) ?? null,
    update: async (args: { where: { id: string }; data: Partial<MockEmailVerification> }) => {
      const record = globalForMock.mockEmailVerifications.find((r) => r.id === args.where.id);
      if (!record) throw new Error("EmailVerification not found");
      const dataAny = args.data as any;
      if (dataAny.attempts && typeof dataAny.attempts === "object") {
        record.attempts += dataAny.attempts.increment ?? 0;
      } else {
        Object.assign(record, args.data);
      }
      return record;
    },
    deleteMany: async (args: { where: { email?: string; verified?: boolean; expiresAt?: { lt?: Date } } }) => {
      const before = globalForMock.mockEmailVerifications.length;
      globalForMock.mockEmailVerifications = globalForMock.mockEmailVerifications.filter((r) => {
        if (args.where.email && r.email !== args.where.email) return true;
        if (args.where.verified !== undefined && r.verified !== args.where.verified) return true;
        if (args.where.expiresAt?.lt && r.expiresAt >= args.where.expiresAt.lt) return true;
        return false;
      });
      return { count: before - globalForMock.mockEmailVerifications.length };
    },
  },

  passwordResetToken: {
    create: async (args: { data: Omit<MockPasswordResetToken, "id" | "createdAt"> }) => {
      const record: MockPasswordResetToken = { ...args.data, id: uuid(), createdAt: new Date() };
      globalForMock.mockPasswordResetTokens.push(record);
      return record;
    },
    findUnique: async (args: { where: { tokenHash?: string; id?: string } }) => {
      if (args.where.tokenHash) return globalForMock.mockPasswordResetTokens.find((r) => r.tokenHash === args.where.tokenHash) ?? null;
      if (args.where.id) return globalForMock.mockPasswordResetTokens.find((r) => r.id === args.where.id) ?? null;
      return null;
    },
    update: async (args: { where: { id: string }; data: Partial<MockPasswordResetToken> }) => {
      const record = globalForMock.mockPasswordResetTokens.find((r) => r.id === args.where.id);
      if (!record) throw new Error("PasswordResetToken not found");
      Object.assign(record, args.data);
      return record;
    },
    updateMany: async (args: { where: { userId?: string; used?: boolean }; data: Partial<MockPasswordResetToken> }) => {
      let count = 0;
      globalForMock.mockPasswordResetTokens.forEach((r) => {
        if (args.where.userId && r.userId !== args.where.userId) return;
        if (args.where.used !== undefined && r.used !== args.where.used) return;
        Object.assign(r, args.data);
        count++;
      });
      return { count };
    },
    deleteMany: async (args: { where: { expiresAt?: { lt?: Date } } }) => {
      const before = globalForMock.mockPasswordResetTokens.length;
      if (args.where.expiresAt?.lt) {
        globalForMock.mockPasswordResetTokens = globalForMock.mockPasswordResetTokens.filter((r) => r.expiresAt >= args.where.expiresAt!.lt!);
      }
      return { count: before - globalForMock.mockPasswordResetTokens.length };
    },
  },

  session: {
    create: async (args: { data: Omit<MockSession, "id" | "createdAt" | "user"> }) => {
      const record: MockSession = { ...args.data, id: uuid(), createdAt: new Date() };
      globalForMock.mockSessions.push(record);
      return record;
    },
    findUnique: async (args: { where: { token?: string; id?: string }; include?: { user?: boolean } }) => {
      let record: MockSession | undefined;
      if (args.where.token) record = globalForMock.mockSessions.find((s) => s.token === args.where.token);
      if (args.where.id) record = globalForMock.mockSessions.find((s) => s.id === args.where.id);
      if (!record) return null;
      if (args.include?.user) {
        const user = globalForMock.mockUsers.find((u) => u.id === record!.userId);
        return { ...record, user: user ?? null };
      }
      return record;
    },
    delete: async (args: { where: { token?: string; id?: string } }) => {
      const idx = globalForMock.mockSessions.findIndex((s) =>
        args.where.token ? s.token === args.where.token : s.id === args.where.id
      );
      if (idx === -1) throw new Error("Session not found");
      const [deleted] = globalForMock.mockSessions.splice(idx, 1);
      return deleted;
    },
    deleteMany: async (args: { where: { userId?: string; expiresAt?: { lt?: Date } } }) => {
      const before = globalForMock.mockSessions.length;
      globalForMock.mockSessions = globalForMock.mockSessions.filter((s) => {
        if (args.where.userId && s.userId !== args.where.userId) return true;
        if (args.where.expiresAt?.lt && s.expiresAt >= args.where.expiresAt.lt) return true;
        return false;
      });
      return { count: before - globalForMock.mockSessions.length };
    },
  },

  auditLog: {
    create: async (args: { data: Omit<MockAuditLog, "id" | "createdAt"> }) => {
      const record: MockAuditLog = { ...args.data, id: uuid(), createdAt: new Date() };
      globalForMock.mockAuditLogs.push(record);
      return record;
    },
  },

  document: {
    create: async (args: { data: Omit<MockDocument, "id" | "createdAt"> }) => {
      const doc: MockDocument = { ...args.data, id: uuid(), createdAt: new Date() };
      globalForMock.mockDocuments.push(doc);
      return doc;
    },
    findMany: async (args?: {
      where?: { userId?: string };
      orderBy?: { createdAt?: "asc" | "desc" };
      take?: number;
    }) => {
      let docs = [...globalForMock.mockDocuments];
      if (args?.where?.userId) docs = docs.filter((d) => d.userId === args.where!.userId);
      if (args?.orderBy?.createdAt) {
        docs.sort((a, b) => {
          const diff = a.createdAt.getTime() - b.createdAt.getTime();
          return args.orderBy!.createdAt === "asc" ? diff : -diff;
        });
      }
      if (args?.take) docs = docs.slice(0, args.take);
      return docs;
    },
  },

  draft: {
    create: async (args: { data: Omit<MockDraft, "id" | "createdAt" | "updatedAt"> }) => {
      const now = new Date();
      const draft: MockDraft = { ...args.data, id: uuid(), createdAt: now, updatedAt: now };
      globalForMock.mockDrafts.push(draft);
      return draft;
    },
  },
};

// ─── Dynamic Client Switcher ──────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getPrisma(): any {
  return realPrisma ?? mockPrisma;
}

/**
 * @deprecated Use `getPrisma()` instead for clarity.
 * Kept for backward-compat with existing code that imports `prisma`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const prisma: any = new Proxy({} as any, {
  get(_target, prop) {
    return getPrisma()[prop as string];
  },
});
