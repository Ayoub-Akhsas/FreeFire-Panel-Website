import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/ProfilePage";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your account profile and preferences",
};

export default function Page() {
  return <ProfilePage />;
}
