import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/server/crypto-utils";
import { validateResetToken, resetPassword } from "@/lib/server/password-reset-service";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const rl = checkRateLimit(`reset-password:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { token, password } = body;

    if (!token?.trim()) {
      return NextResponse.json({ error: "Reset token is required." }, { status: 400 });
    }
    if (!password || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    // Validate token first without consuming it
    const { valid, userId } = await validateResetToken(token);
    if (!valid) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const newPasswordHash = hashPassword(password);
    const result = await resetPassword(token, newPasswordHash);

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    await logAuditEvent({
      userId,
      action: "password_reset_complete",
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({ success: true, message: "Password reset successfully. You can now log in." });
  } catch (err: unknown) {
    console.error("[Reset Password Error]", err);
    return NextResponse.json({ error: "Password reset failed. Please try again." }, { status: 500 });
  }
}
