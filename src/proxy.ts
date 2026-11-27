import { NextResponse, type NextRequest } from "next/server";

/**
 * Convenience redirect only: sends visitors without a session cookie to the login page.
 * It is NOT the security check. Every admin page and action verifies the session
 * and role on the server (see lib/auth/session.ts) and Firestore rules deny client writes.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.has("__session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };
