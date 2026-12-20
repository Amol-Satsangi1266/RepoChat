import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { AUTH_COOKIE } from "@/lib/auth-cookie";

// Runs on the Next.js server BEFORE a page renders (Next 16 renamed
// "middleware" to "proxy"). It only does fast, optimistic redirects based on
// the hint cookie; the backend still verifies the real session on every call.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthed = request.cookies.get(AUTH_COOKIE)?.value === "1";

  // Coming back from GitHub: the hint cookie isn't set yet, let it through.
  if (pathname.startsWith("/auth/callback")) {
    return NextResponse.next();
  }

  // Protected pages: no hint cookie -> go to /login, remembering where you were.
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/chat")) {
    if (!isAuthed) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Already logged in -> no reason to see the login page.
  if (pathname === "/login" && isAuthed) {
    const dash = request.nextUrl.clone();
    dash.pathname = "/dashboard";
    dash.search = "";
    return NextResponse.redirect(dash);
  }

  return NextResponse.next();
}

// Only run the proxy for these paths (skips images, CSS, JS, etc.).
export const config = {
  matcher: ["/dashboard/:path*", "/chat/:path*", "/login", "/auth/callback"],
};
