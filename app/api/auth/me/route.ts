import { NextRequest, NextResponse } from "next/server";
import { validateSessionFromCookie, COOKIE_NAME } from "@/lib/server/auth-service";

export async function GET(request: NextRequest) {
  try {
    const cookieValue = request.cookies.get(COOKIE_NAME)?.value;
    if (!cookieValue) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const user = await validateSessionFromCookie(cookieValue);
    if (!user) {
      const response = NextResponse.json({ user: null }, { status: 401 });
      response.cookies.set(COOKIE_NAME, "", { maxAge: 0, path: "/" });
      return response;
    }

    return NextResponse.json({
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
    console.error("[Me Error]", err);
    return NextResponse.json({ user: null }, { status: 401 });
  }
}
