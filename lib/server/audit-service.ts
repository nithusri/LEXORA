import { getPrisma } from "@/lib/server/prisma";

export type AuditAction =
  | "register"
  | "login"
  | "login_failed"
  | "logout"
  | "email_verified"
  | "otp_failed"
  | "password_reset_request"
  | "password_reset_complete"
  | "session_expired";

export interface AuditEventData {
  userId?: string;
  action: AuditAction;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Logs an authentication event to the AuditLog table.
 * Failures are silently swallowed to never block the main auth flow.
 */
export async function logAuditEvent(data: AuditEventData): Promise<void> {
  try {
    const prisma = getPrisma();
    await prisma.auditLog.create({
      data: {
        userId: data.userId ?? null,
        action: data.action,
        ipAddress: data.ipAddress ?? null,
        userAgent: data.userAgent ?? null,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });
  } catch (err: unknown) {
    // Audit logging must never break the auth flow
    console.error("[AuditLog Error]", err);
  }
}

/**
 * Extracts IP address from request headers (works behind reverse proxies).
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
