import { cookies } from "next/headers";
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

/** Prefer this in Route Handlers — setting cookies on `NextResponse` is reliable across Next.js versions. */
export function attachAuthCookie(response: NextResponse, token: string) {
  response.cookies.set(AUTH_COOKIE, token, {
    ...cookieBase,
    secure: secureInProd(),
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function attachClearAuthCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE, "", {
    ...cookieBase,
    secure: secureInProd(),
    maxAge: 0,
  });
}

export async function setAuthCookie(token: string) {
  const jar = await cookies();
  jar.set(AUTH_COOKIE, token, {
    ...cookieBase,
    secure: secureInProd(),
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie() {
  const jar = await cookies();
  jar.set(AUTH_COOKIE, "", {
    ...cookieBase,
    secure: secureInProd(),
    maxAge: 0,
  });
}

export async function getAuthCookie() {
  const jar = await cookies();
  return jar.get(AUTH_COOKIE)?.value ?? null;
}

