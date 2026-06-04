import { NextRequest, NextResponse } from "next/server";
import { clearSession, COOKIE_NAME } from "@/lib/server/auth-service";
import { logAuditEvent, getClientIP } from "@/lib/server/audit-service";
import { verifyJWT } from "@/lib/server/crypto-utils";

export async function POST(request: NextRequest) {
  try {
    const cookieValue = request.cookies.get(COOKIE_NAME)?.value ?? "";
    const response = NextResponse.json({ success: true });

    // Extract userId for audit log before clearing session
    let userId: string | undefined;
    if (cookieValue) {
      const payload = verifyJWT(cookieValue);
      userId = payload?.sub;
      await clearSession(response, cookieValue);
    } else {
      // Clear cookie even if no session found
      response.cookies.set(COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/",
      });
    }

    await logAuditEvent({
      userId,
      action: "logout",
      ipAddress: getClientIP(request),
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return response;
  } catch (err: unknown) {
    console.error("[Logout Error]", err);
    // Always succeed on logout
    const response = NextResponse.json({ success: true });
    response.cookies.set(COOKIE_NAME, "", { maxAge: 0, path: "/" });
    return response;
  }
}
