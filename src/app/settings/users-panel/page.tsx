import type { Metadata } from "next";
import { UsersPanelForm } from "@/components/settings/users-panel/UsersPanelForm";

export const metadata: Metadata = {
  title: "Users Panel · Settings",
  description: "Configure users panel preferences",
};

export default function SettingsUsersPanelPage() {
  return <UsersPanelForm />;
}
