import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuditLogsTable } from "@/components/settings/audit-logs/AuditLogsTable";
import { getSessionUser } from "@/lib/sessionUser";
import { hasRoleAtLeast } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Audit Logs · Settings",
  description: "Security and activity audit trail",
};

export default async function AuditLogsPage() {
  const user = await getSessionUser();
  if (!user || !hasRoleAtLeast(user.role, "ADMIN")) {
    redirect("/settings");
  }

  return <AuditLogsTable />;
}
