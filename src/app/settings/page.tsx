import { redirect } from "next/navigation";

/** Legacy URL: account UI lives on `/profile`. */
export default function SettingsPage() {
  redirect("/profile");
}
