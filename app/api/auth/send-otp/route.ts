import { NextRequest, NextResponse } from "next/server";
import { sendVerificationOTP } from "@/lib/server/otp-service-v2";
import { checkRateLimit } from "@/lib/server/rate-limiter";
import { getClientIP } from "@/lib/server/audit-service";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    // Rate limiting: 5 OTP sends per 15 minutes per IP
    const rl = checkRateLimit(`send-otp:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, message: `Too many requests. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { credential } = body;

    if (!credential?.trim()) {
      return NextResponse.json({ success: false, message: "Email is required." }, { status: 400 });
    }

    // Only support email-based OTP now (phone OTP can be re-added via Twilio)
    const email = credential.toLowerCase().trim();
    const result = await sendVerificationOTP(email);

    if (result.success) {
      return NextResponse.json({ success: true, message: result.message });
    } else {
      return NextResponse.json({ success: false, message: result.message }, { status: 400 });
    }
  } catch (err: unknown) {
    console.error("[send-otp route error]", err);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
