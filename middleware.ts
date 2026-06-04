import { NextRequest, NextResponse } from "next/server";
import { verifyJWT } from "@/lib/server/crypto-utils";

export const runtime = "nodejs";

// Routes that require authentication
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/cases",
  "/chat",
  "/documents",
  "/drafts",
  "/settings",
];

// Routes that are always public (bypass auth check)
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/welcome",
  "/onboarding",
];

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "lexora_session";

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
}

function isPublicPath(pathname: string): boolean {
  // Always allow API routes and Next.js internals
  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname.includes(".")) {
    return true;
  }
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for public paths and API routes
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // Enforce auth on protected paths
  if (isProtectedPath(pathname)) {
    const cookieValue = request.cookies.get(COOKIE_NAME)?.value;

    if (!cookieValue) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Fast JWT-only validation (no DB call) for middleware performance
    const payload = verifyJWT(cookieValue);
    if (!payload) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      const response = NextResponse.redirect(loginUrl);
      // Clear the invalid cookie
      response.cookies.set(COOKIE_NAME, "", { maxAge: 0, path: "/" });
      return response;
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
