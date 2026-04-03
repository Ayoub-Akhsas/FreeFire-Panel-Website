import type { Metadata } from "next";
import { UsersManagement } from "@/components/settings/users/UsersManagement";

export const metadata: Metadata = {
  title: "Users · Settings",
  description: "Manage users",
};

export default function SettingsUsersPage() {
  return <UsersManagement />;
}
