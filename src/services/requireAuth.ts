import "server-only";

import { verifyAccessToken } from "@/lib/auth";
import { getAuthCookie } from "@/services/serverCookies";

export async function requireAuth() {
  const token = await getAuthCookie();
  if (!token) return null;
  try {
    return verifyAccessToken(token);
  } catch {
    return null;
  }
}
