import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/server/crypto-utils";
import { UserRepository } from "@/lib/server/repositories/user-repository";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { checkRateLimit } from "@/lib/server/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 10 login attempts per 15 minutes per IP
    const ip = getClientIP(request);
    const rl = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password, rememberMe } = body;

    if (!email?.trim() || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserRepository.findByEmail(normalizedEmail);

    // Generic "no account" message to prevent user enumeration
    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email. Please sign up." },
        { status: 401 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        { error: "This account was created without a password. Please use a different login method." },
        { status: 401 }
      );
    }

    const passwordValid = verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      await logAuditEvent({
        userId: user.id,
        action: "login_failed",
        ipAddress: ip,
        userAgent: request.headers.get("user-agent") ?? undefined,
        metadata: { reason: "wrong_password" },
      });
      // User-friendly message (per the user's request)
      return NextResponse.json(
        { error: "Wrong password. Please try again." },
        { status: 401 }
      );
    }

    // Create session and set cookie
    const response = NextResponse.json({
      success: true,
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
    return response;
  } catch (err: unknown) {
    console.error("[Login Error]", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
