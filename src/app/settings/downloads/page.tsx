import type { Metadata } from "next";
import { DownloadsManagement } from "@/components/settings/downloads/DownloadsManagement";

export const metadata: Metadata = {
  title: "Downloads · Settings",
  description: "Manage Download Center items",
};

export default function SettingsDownloadsPage() {
  return <DownloadsManagement />;
}

