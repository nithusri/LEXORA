import { NextRequest, NextResponse } from "next/server";
import { verifyEmailOTP } from "@/lib/server/otp-service-v2";
import { UserRepository } from "@/lib/server/repositories/user-repository";
import { createSessionCookie } from "@/lib/server/auth-service";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    // Rate limiting: 5 OTP verify attempts per 15 minutes per IP
    const rl = checkRateLimit(`verify-email:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, otp } = body;

    if (!email?.trim() || !otp?.trim()) {
      return NextResponse.json({ error: "Email and OTP are required." }, { status: 400 });
    }

    const result = await verifyEmailOTP(email.trim(), otp.trim());
    if (!result.success) {
      await logAuditEvent({
        action: "otp_failed",
        ipAddress: ip,
        metadata: { email: email.toLowerCase().trim() },
      });
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Mark email as verified and create session
    const user = await UserRepository.findByEmail(email.trim());
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    await UserRepository.markEmailVerified(user.id);

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        practiceType: user.practice,
        emailVerified: true,
        createdAt: user.createdAt,
      },
    });

    // Create authenticated session after verification
    await createSessionCookie(response, user.id, user.email, false);

    await logAuditEvent({
      userId: user.id,
      action: "email_verified",
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return response;
  } catch (err: unknown) {
    console.error("[Verify Email Error]", err);
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 500 });
  }
}
