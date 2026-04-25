import type { Metadata } from "next";
import { LicensesPage } from "@/components/settings/licenses/LicensesPage";

export const metadata: Metadata = {
  title: "Licenses · Settings",
  description: "Manage AuthlyX license keys",
};

export default function SettingsLicensesPage() {
  return <LicensesPage />;
}
