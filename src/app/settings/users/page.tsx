import type { Metadata } from "next";
import Link from "next/link";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

export const metadata: Metadata = {
  title: "Users · Settings",
  description: "Manage users",
};

export default function SettingsUsersPage() {
  return (
    <div className="relative isolate min-h-full overflow-x-hidden text-white">
      <UnifiedPageBackground />
      <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-2 text-sm text-white/65">
          User management will appear here. Admins can extend this section to list and manage accounts.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
        >
          Open admin dashboard
        </Link>
      </div>
    </div>
  );
}
