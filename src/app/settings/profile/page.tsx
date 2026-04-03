import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Profile · Settings",
  description: "Your account profile and preferences",
};

export default function SettingsProfilePage() {
  return <ProfilePage embedded />;
}
