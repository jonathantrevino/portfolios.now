import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Pages under /admin that signed-out people must still reach
const PUBLIC_ADMIN_PATHS = ["/admin/sign-in", "/admin/sign-out"];

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // 1. Let the sign-in page and the sign-out route through
  if (PUBLIC_ADMIN_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const session = req.auth;

  // 2. Not signed in, or the session can't be refreshed: go sign in
  if (!session || session.error === "RefreshTokenError") {
    console.log("redirecting to /admin/sign-in from middleware");
    return NextResponse.redirect(new URL("/admin/sign-in", req.nextUrl.origin));
  }

  // 3. Signed in but not an admin: go home
  if (!session.user?.groups?.includes("admins")) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  // 4. Admin: carry on to the page
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  return response;
});

// Only run for /admin and everything under it
export const config = {
  matcher: ["/admin/:path*"],
};
