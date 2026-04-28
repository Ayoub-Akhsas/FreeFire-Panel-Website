import type { Metadata } from "next";
import { ProfileTicketsTableClient } from "@/components/profile/tickets/ProfileTicketsTableClient";

export const metadata: Metadata = {
  title: "Tickets · Profile",
  description: "Your support tickets",
};

export default function ProfileTicketsPage() {
  return <ProfileTicketsTableClient />;
}

