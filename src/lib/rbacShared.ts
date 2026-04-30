import {
  type AppPermission,
  type AppRole,
  hasRolePermission,
  normalizeRole,
} from "@/lib/permissions";

export function hasPermission(
  user: { role: AppRole; permissions?: readonly AppPermission[] } | null | undefined,
  permission: AppPermission,
): boolean {
  if (!user) return false;
  if (normalizeRole(user.role) === "OWNER") return true;
  if (user.permissions != null) return user.permissions.includes(permission);
  return hasRolePermission(user.role, permission);
}

export function roleLabel(role: unknown): string {
  const normalized = normalizeRole(role);
  if (normalized === "OWNER") return "Owner";
  if (normalized === "ADMIN") return "Administrator";
  if (normalized === "SUPPORT") return "Support";
  if (normalized === "MODERATOR") return "Moderator";
  return "Client";
}
