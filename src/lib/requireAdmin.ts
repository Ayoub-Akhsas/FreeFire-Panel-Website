import { requireRole } from "@/lib/rbac";

export async function requireAdmin() {
  return requireRole("ADMIN");
}
