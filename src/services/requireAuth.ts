import { getAuthCookie } from "@/services/cookies";
import { verifyAccessToken } from "@/lib/auth";

export async function requireAuth() {
  const token = await getAuthCookie();
  if (!token) return null;
  try {
    return verifyAccessToken(token);
  } catch {
    return null;
  }
}

