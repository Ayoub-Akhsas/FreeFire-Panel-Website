import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your account profile",
};

export default function ProfileRoutePage() {
  return <ProfilePage embedded />;
}
