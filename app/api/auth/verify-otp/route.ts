import { NextRequest, NextResponse } from "next/server";
import { verifyEmailOTP } from "@/lib/server/otp-service-v2";
import { UserRepository } from "@/lib/server/repositories/user-repository";
import { createSessionCookie } from "@/lib/server/auth-service";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const rl = checkRateLimit(`verify-otp:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: `Too many attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { credential, otp } = body;

    if (!credential?.trim() || !otp?.trim()) {
      return NextResponse.json(
        { success: false, message: "Email and OTP are required." },
        { status: 400 }
      );
    }

    const result = await verifyEmailOTP(credential.trim(), otp.trim());
    if (!result.success) {
      await logAuditEvent({
        action: "otp_failed",
        ipAddress: ip,
        metadata: { email: credential.toLowerCase().trim() },
      });
      return NextResponse.json({ success: false, message: result.message }, { status: 400 });
    }

    // Mark user as verified and create session
    const user = await UserRepository.findByEmail(credential.trim());
    if (user) {
      if (!user.emailVerified) {
        await UserRepository.markEmailVerified(user.id);
      }

      const response = NextResponse.json({ success: true, message: "OTP verified successfully." });
      await createSessionCookie(response, user.id, user.email, false);

      await logAuditEvent({
        userId: user.id,
        action: "email_verified",
        ipAddress: ip,
        userAgent: request.headers.get("user-agent") ?? undefined,
      });

      return response;
    }

    return NextResponse.json({ success: true, message: "OTP verified." });
  } catch (err: unknown) {
    console.error("[verify-otp route error]", err);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
