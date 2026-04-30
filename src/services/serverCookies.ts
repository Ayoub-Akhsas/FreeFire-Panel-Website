import "server-only";

import { cookies } from "next/headers";
import { AUTH_COOKIE, authCookieValueOptions } from "@/services/cookies";

export async function setAuthCookie(token: string) {
  const jar = await cookies();
  jar.set(AUTH_COOKIE, token, authCookieValueOptions(60 * 60 * 24 * 7));
}

export async function clearAuthCookie() {
  const jar = await cookies();
  jar.set(AUTH_COOKIE, "", authCookieValueOptions(0));
}

export async function getAuthCookie() {
  const jar = await cookies();
  return jar.get(AUTH_COOKIE)?.value ?? null;
}
