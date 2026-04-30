import "server-only";

import { verifyAccessToken } from "@/lib/auth";
import { type AppPermission, type AppRole, normalizeRole } from "@/lib/permissions";
import { getEffectivePermissionsForRole } from "@/lib/permissionMatrix";
import { prisma } from "@/lib/prisma";
import { getAuthCookie } from "@/services/serverCookies";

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
  role: AppRole;
  permissions: AppPermission[];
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
    if (!user) return null;
    const role = normalizeRole(user.role);
    const permissions = await getEffectivePermissionsForRole(role);
    return { ...user, role, permissions };
  } catch {
    return null;
  }
}
