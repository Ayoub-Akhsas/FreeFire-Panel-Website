import type { UserRole } from "@prisma/client";

export const APP_ROLES = ["OWNER", "ADMIN", "SUPPORT", "MODERATOR", "CLIENT"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const ALL_PERMISSIONS = [
  "users.view",
  "users.create",
  "users.update",
  "users.delete",
  "products.view",
  "products.create",
  "products.update",
  "products.delete",
  "downloads.view",
  "downloads.update",
  "downloads.upload",
  "tickets.view",
  "tickets.reply",
  "tickets.close",
  "tickets.delete",
  "settings.view",
  "analytics.view",
] as const;

export type AppPermission = (typeof ALL_PERMISSIONS)[number];

const fullPermissions = [...ALL_PERMISSIONS] as readonly AppPermission[];

/** Built-in defaults when no `RolePermission` rows exist. DB overrides merge on top (see `permissionMatrix.ts`). */
export const ROLE_PERMISSIONS: Record<AppRole, readonly AppPermission[]> = {
  OWNER: fullPermissions,
  ADMIN: fullPermissions,
  SUPPORT: ["settings.view", "tickets.view", "tickets.reply", "tickets.close"],
  MODERATOR: ["settings.view", "analytics.view", "users.view", "products.view", "tickets.view"],
  CLIENT: [],
};

const ROLE_RANK: Record<AppRole, number> = {
  CLIENT: 0,
  MODERATOR: 1,
  SUPPORT: 2,
  ADMIN: 3,
  OWNER: 4,
};

export function normalizeRole(role: unknown): AppRole {
  if (typeof role !== "string") return "CLIENT";
  const value = role.trim().toUpperCase();
  if (value === "ADMIN") return "ADMIN";
  if (value === "OWNER") return "OWNER";
  if (value === "SUPPORT") return "SUPPORT";
  if (value === "MODERATOR") return "MODERATOR";
  if (value === "CLIENT") return "CLIENT";
  // Legacy safety: old title-cased variants from previous UI/data.
  if (value === "ADMINISTRATOR") return "ADMIN";
  return "CLIENT";
}

export function rolePermissions(role: unknown): readonly AppPermission[] {
  return ROLE_PERMISSIONS[normalizeRole(role)];
}

export function hasRoleAtLeast(role: unknown, requiredRole: AppRole): boolean {
  return ROLE_RANK[normalizeRole(role)] >= ROLE_RANK[requiredRole];
}

/** Static default permission list (no database). Prefer session `permissions` from `/api/auth/me`. */
export function listDefaultPermissionsForRole(role: unknown): readonly AppPermission[] {
  const normalized = normalizeRole(role);
  if (normalized === "OWNER") return fullPermissions;
  return rolePermissions(normalized);
}

/** @deprecated Use `listDefaultPermissionsForRole` or effective permissions from the session. */
export const listPermissionsForRole = listDefaultPermissionsForRole;

/**
 * Client-side check when `permissions` comes from `/api/auth/me` (or server session).
 * Falls back to static `ROLE_PERMISSIONS` if `permissions` is undefined.
 */
export function permissionAllowed(
  role: unknown,
  permissions: readonly AppPermission[] | undefined | null,
  permission: AppPermission,
): boolean {
  const normalized = normalizeRole(role);
  if (normalized === "OWNER") return true;
  if (permissions != null) return permissions.includes(permission);
  return hasRolePermission(role, permission);
}

/** Static default matrix only (no DB overrides). */
export function hasRolePermission(role: unknown, permission: AppPermission): boolean {
  const normalized = normalizeRole(role);
  if (normalized === "OWNER") return true;
  return ROLE_PERMISSIONS[normalized].includes(permission);
}

export function castRole(role: unknown): UserRole {
  return normalizeRole(role) as UserRole;
}
