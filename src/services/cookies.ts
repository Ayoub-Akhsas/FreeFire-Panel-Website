import type { NextResponse } from "next/server";

export const AUTH_COOKIE = "access_token";

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};

function secureInProd() {
  return process.env.NODE_ENV === "production";
}

/** Options for `cookies().set` / response cookie helpers (no `next/headers`). */
export function authCookieValueOptions(maxAge: number) {
  return {
    ...cookieBase,
    secure: secureInProd(),
    maxAge,
  };
}

/** Prefer this in Route Handlers — setting cookies on `NextResponse` is reliable across Next.js versions. */
export function attachAuthCookie(response: NextResponse, token: string) {
  response.cookies.set(AUTH_COOKIE, token, authCookieValueOptions(60 * 60 * 24 * 7));
}

export function attachClearAuthCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE, "", authCookieValueOptions(0));
}
