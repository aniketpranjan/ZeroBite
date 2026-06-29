/**
 * proxy.ts — Next.js 16 middleware (Edge Runtime)
 *
 * Next.js 16 uses "proxy.ts" as the middleware file name.
 * Uses auth-edge.ts (no mongoose / bcryptjs) so the Edge Runtime
 * doesn't crash trying to load Node.js-only modules.
 */
import { auth } from "@/lib/auth-edge";
import { NextResponse } from "next/server";

// Routes that require a valid session
const protectedPrefixes = ["/dashboard", "/profile", "/settings"];

// Routes only accessible when NOT logged in
const authOnlyRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth?.user;
  const userRole   = req.auth?.user?.role as string | undefined;

  const isProtected = protectedPrefixes.some((p) => nextUrl.pathname.startsWith(p));
  const isAuthOnly  = authOnlyRoutes.some((r)  => nextUrl.pathname.startsWith(r));

  // Unauthenticated → redirect to login
  if (isProtected && !isLoggedIn) {
    const url = new URL("/login", nextUrl.origin);
    url.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Already logged in → bounce away from auth pages
  if (isAuthOnly && isLoggedIn) {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  // /dashboard root → redirect to role-specific sub-route
  if (nextUrl.pathname === "/dashboard" && isLoggedIn) {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  // Role-based access guards
  if (nextUrl.pathname.startsWith("/dashboard/admin") && userRole !== "admin") {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  if (nextUrl.pathname.startsWith("/dashboard/volunteer") && userRole !== "volunteer" && userRole !== "admin") {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  if (nextUrl.pathname.startsWith("/dashboard/donor") && userRole !== "donor" && userRole !== "admin") {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  if (nextUrl.pathname.startsWith("/dashboard/ngo") && userRole !== "ngo" && userRole !== "admin") {
    return NextResponse.redirect(new URL(roleDashboard(userRole), nextUrl.origin));
  }

  return NextResponse.next();
});

function roleDashboard(role?: string): string {
  if (role === "ngo")       return "/dashboard/ngo";
  if (role === "admin")     return "/dashboard/admin";
  if (role === "volunteer") return "/dashboard/volunteer";
  return "/dashboard/donor";
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon\\.ico|public).*)"],
};
