import { verifyAccessToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAuthCookie } from "@/services/cookies";

const sessionSelect = {
  id: true,
  email: true,
  username: true,
  name: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
} as const;

export type SessionUserRecord = {
  id: string;
  email: string;
  username: string;
  name: string | null;
  role: "CLIENT" | "ADMIN";
  avatarUrl: string | null;
  createdAt: Date;
};

export async function getSessionUser(): Promise<SessionUserRecord | null> {
  const token = await getAuthCookie();
  if (!token) return null;
  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: sessionSelect,
    });
    return user;
  } catch {
    return null;
  }
}
