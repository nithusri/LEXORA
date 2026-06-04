import { NextRequest, NextResponse } from "next/server";
import { requestPasswordReset } from "@/lib/server/password-reset-service";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    // Rate limiting: 3 reset requests per hour per IP
    const rl = checkRateLimit(`forgot-password:${ip}`, 3, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    const result = await requestPasswordReset(email.trim());

    await logAuditEvent({
      action: "password_reset_request",
      ipAddress: ip,
      metadata: { email: email.toLowerCase().trim() },
    });

    // Always return 200 to prevent email enumeration
    return NextResponse.json({ success: true, message: result.message });
  } catch (err: unknown) {
    console.error("[Forgot Password Error]", err);
    return NextResponse.json({ success: true, message: "If an account exists, a reset link has been sent." });
  }
}
