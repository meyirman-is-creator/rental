import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_TOKEN_KEY = "azv_access_token";

const PUBLIC_PATHS = ["/auth", "/auth/login", "/auth/registration"];
const AUTH_PREFIX = "/auth";

function isPublicPath(pathname: string): boolean {
  if (pathname.startsWith(AUTH_PREFIX)) return true;
  if (pathname === "/") return true;
  return PUBLIC_PATHS.includes(pathname);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ACCESS_TOKEN_KEY)?.value;

  if (pathname.startsWith("/client") && !token) {
    const loginUrl = new URL("/auth", request.url);
    return NextResponse.redirect(loginUrl);
  }

  const isVerifyEmailOrChangeEmail =
    pathname.includes("/auth/registration/verify-email");
  if (pathname.startsWith("/auth") && token && !pathname.includes("upload-document") && !isVerifyEmailOrChangeEmail) {
    const clientUrl = new URL("/client/list", request.url);
    return NextResponse.redirect(clientUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/auth/:path*"],
};
