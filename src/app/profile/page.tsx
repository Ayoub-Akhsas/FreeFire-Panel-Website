import { redirect } from "next/navigation";

/** Profile UI lives under `/settings/profile` with sidebar navigation. */
export default function ProfileRedirectPage() {
  redirect("/settings/profile");
}
