import "server-only";

import type { SessionUserRecord } from "@/lib/sessionUser";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { type AppPermission, type AppRole, hasRoleAtLeast } from "@/lib/permissions";

export async function requirePermission(permission: AppPermission): Promise<SessionUserRecord | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (!hasPermission(user, permission)) return null;
  return user;
}

export async function requireRole(role: AppRole): Promise<SessionUserRecord | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (!hasRoleAtLeast(user.role, role)) return null;
  return user;
}

/** ADMIN and OWNER only — for audit logs and other highly sensitive admin surfaces. */
export async function requireAdminOrOwner(): Promise<SessionUserRecord | null> {
  return requireRole("ADMIN");
}
