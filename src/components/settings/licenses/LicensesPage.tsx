"use client";

/**
 * Shell for `/settings/licenses`. UI: `LicensesDashboard` + `CreateLicenseModal`.
 * Data: PostgreSQL via `PanelLicense` and `/api/licenses/*`.
 */
import { LicensesDashboard } from "@/components/settings/licenses/LicensesDashboard";

export function LicensesPage() {
  return <LicensesDashboard />;
}
