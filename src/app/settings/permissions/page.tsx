import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PermissionsSettingsClient } from "@/components/settings/permissions/PermissionsSettingsClient";
import { requireRole } from "@/lib/rbac";

export const metadata: Metadata = {
  title: "Permissions · Settings",
  description: "Manage role permissions (owner only)",
};

export default async function PermissionsPage() {
  const owner = await requireRole("OWNER");
  if (!owner) redirect("/");

  return <PermissionsSettingsClient />;
}
