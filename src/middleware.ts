import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/properties", "/guest", "/profile", "/analytics", "/finance", "/expenses"];
const authOnlyPaths = ["/sign-in", "/sign-up", "/verify-otp"];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get("token")?.value || "";

  console.log("Token:", token);
  console.log(`Middleware running on ${pathname}, token exists: ${!!token}`);

  if (protectedPaths.some((path) => pathname.startsWith(path)) && !token) {
    console.log("Redirecting to sign-in");
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (authOnlyPaths.some((path) => pathname.startsWith(path)) && token) {
    console.log("Redirecting to dashboard");
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/profile",
    "/properties/:path*",
    "/guest",
    "/expenses",
    "/analytics",
    "/finance",
    "/sign-in",
    "/sign-up",
    "/verify-otp",
  ],
};
