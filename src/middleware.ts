// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define which paths are protected and which are auth-only
const protectedPaths = ["/dashboard", "/properties", "/guests", "/profile","/analytics","/finances"];
const authOnlyPaths = ["/sign-in", "/sign-up", "/verify-otp"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token") || "";
  console.log("Token" + token.toString());

  console.log(`Middleware running on ${pathname}, token exists: ${!!token}`); // Add debugging

  // Check if we're on a protected route without auth
  if (protectedPaths.some((path) => pathname.startsWith(path)) && !token) {
    console.log("Redirecting to sign-in"); // Debug log
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // Check if we're on auth routes with auth
  if (authOnlyPaths.some((path) => pathname.startsWith(path)) && token) {
    console.log("Redirecting to dashboard"); // Debug log
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    "/dashboard",
    "/profile",
    "/properties/:path*", // nested route support
    "/guests",
    "/analytics",
    "/finances",
    "/sign-in",
    "/sign-up",
    "/verify-otp",
  ],
};
