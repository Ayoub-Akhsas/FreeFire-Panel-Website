import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { effectiveRole, verifyAccessToken } from "@/lib/auth";

function redirectToLogin(req: NextRequest, pathname: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const url = new URL(`${baseUrl}/login`);
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("access_token")?.value;
    if (!token) return redirectToLogin(req, pathname);
    try {
      const payload = verifyAccessToken(token);
      const role = effectiveRole(payload);
      if (role !== "ADMIN" && role !== "OWNER") {
        return NextResponse.redirect(new URL("/", req.url));
      }
      return NextResponse.next();
    } catch {
      return redirectToLogin(req, pathname);
    }
  }

  if (!pathname.startsWith("/panel")) return NextResponse.next();

  const token = req.cookies.get("access_token")?.value;
  if (!token) return redirectToLogin(req, pathname);

  try {
    verifyAccessToken(token);
    return NextResponse.next();
  } catch {
    return redirectToLogin(req, pathname);
  }
}

export const config = {
  matcher: ["/panel/:path*", "/admin/:path*"],
};

