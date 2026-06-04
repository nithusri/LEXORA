import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/server/crypto-utils";
import { UserRepository } from "@/lib/server/repositories/user-repository";
import { sendVerificationOTP } from "@/lib/server/otp-service-v2";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 registrations per hour per IP
    const ip = getClientIP(request);
    const rl = checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, phone, password, role, practiceType } = body;

    // Validation
    if (!name?.trim()) return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }
    if (!password || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for duplicate email
    const existing = await UserRepository.findByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // Hash password and create user
    const passwordHash = hashPassword(password);
    const user = await UserRepository.create({
      email: normalizedEmail,
      name: name.trim(),
      phone: phone?.trim() || undefined,
      passwordHash,
      role: role ?? "Advocate",
      practice: practiceType ?? "Criminal Law",
    });

    // Send OTP for email verification
    await sendVerificationOTP(normalizedEmail, "Enter this code to verify your Lexora account");

    await logAuditEvent({
      userId: user.id,
      action: "register",
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({
      success: true,
      message: "Account created. Please verify your email with the OTP we sent.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        practiceType: user.practice,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
    });
  } catch (err: unknown) {
    console.error("[Register Error]", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
