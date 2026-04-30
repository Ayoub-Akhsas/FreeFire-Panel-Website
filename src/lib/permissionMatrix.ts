import "server-only";

import { unstable_cache } from "next/cache";
import { revalidateTag } from "next/cache";
import type { UserRole } from "@prisma/client";
import {
  ALL_PERMISSIONS,
  type AppPermission,
  type AppRole,
  APP_ROLES,
  normalizeRole,
  ROLE_PERMISSIONS,
} from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const CACHE_TAG = "role-permission-matrix";

function effectiveListForRole(
  role: AppRole,
  overrides: Map<string, boolean>,
): AppPermission[] {
  if (role === "OWNER") return [...ALL_PERMISSIONS];
  const out: AppPermission[] = [];
  for (const p of ALL_PERMISSIONS) {
    const key = `${role}:${p}`;
    if (overrides.has(key)) {
      if (overrides.get(key)) out.push(p);
    } else if (ROLE_PERMISSIONS[role].includes(p)) {
      out.push(p);
    }
  }
  return out;
}

async function buildRoleToPermissions(): Promise<Record<AppRole, AppPermission[]>> {
  const rows = await prisma.rolePermission.findMany({
    select: { role: true, permission: true, enabled: true },
  });
  const overrides = new Map<string, boolean>();
  for (const row of rows) {
    const role = row.role as AppRole;
    if (role === "OWNER") continue;
    overrides.set(`${row.role}:${row.permission}`, row.enabled);
  }
  const result = {} as Record<AppRole, AppPermission[]>;
  for (const role of APP_ROLES) {
    result[role] = effectiveListForRole(role, overrides);
  }
  return result;
}

export const getCachedRolePermissionLists = unstable_cache(
  async () => buildRoleToPermissions(),
  ["role-permission-matrix-v1"],
  { tags: [CACHE_TAG] },
);

export async function getEffectivePermissionsForRole(role: unknown): Promise<AppPermission[]> {
  const normalized = normalizeRole(role);
  const map = await getCachedRolePermissionLists();
  return map[normalized];
}

export function invalidatePermissionMatrixCache() {
  revalidateTag(CACHE_TAG, "default");
}

export function listToPermissionMap(list: readonly AppPermission[]): Record<AppPermission, boolean> {
  const set = new Set(list);
  return Object.fromEntries(ALL_PERMISSIONS.map((p) => [p, set.has(p)])) as Record<AppPermission, boolean>;
}

export function defaultBooleanMatrix(): Record<AppRole, Record<AppPermission, boolean>> {
  const out = {} as Record<AppRole, Record<AppPermission, boolean>>;
  for (const role of APP_ROLES) {
    if (role === "OWNER") {
      out[role] = listToPermissionMap([...ALL_PERMISSIONS]);
    } else {
      out[role] = listToPermissionMap(ROLE_PERMISSIONS[role]);
    }
  }
  return out;
}

export async function getEffectiveBooleanMatrix(): Promise<Record<AppRole, Record<AppPermission, boolean>>> {
  const lists = await getCachedRolePermissionLists();
  const out = {} as Record<AppRole, Record<AppPermission, boolean>>;
  for (const role of APP_ROLES) {
    out[role] = listToPermissionMap(lists[role]);
  }
  return out;
}

const EDITABLE_ROLES = ["ADMIN", "SUPPORT", "MODERATOR", "CLIENT"] as const satisfies readonly AppRole[];

/** Apply UI matrix to DB: rows only where value differs from static default. */
export async function persistPermissionMatrixFromUi(
  matrix: Record<string, Record<string, boolean>>,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({
      where: { role: { in: [...EDITABLE_ROLES] as UserRole[] } },
    });
    for (const roleStr of EDITABLE_ROLES) {
      const role = roleStr as UserRole;
      const rowMap = matrix[roleStr];
      if (!rowMap) continue;
      for (const p of ALL_PERMISSIONS) {
        const desired = Boolean(rowMap[p]);
        const defaultOn = ROLE_PERMISSIONS[roleStr as AppRole].includes(p);
        if (desired !== defaultOn) {
          await tx.rolePermission.create({
            data: { role, permission: p, enabled: desired },
          });
        }
      }
    }
  });
  invalidatePermissionMatrixCache();
}

export function assertAdminKeepsSettingsView(matrix: Record<string, Record<string, boolean>> | undefined) {
  const admin = matrix?.ADMIN;
  if (!admin?.["settings.view"]) {
    return { ok: false as const, error: 'ADMIN must keep "settings.view" so the panel stays manageable.' };
  }
  return { ok: true as const };
}
