import Link from "next/link";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";
import { requireAdmin } from "@/lib/requireAdmin";
import { redirect } from "next/navigation";

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/");

  return (
    <main className="relative isolate min-h-screen overflow-x-hidden text-white">
      <UnifiedPageBackground />
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        <p className="text-xs font-medium uppercase tracking-wide text-[#c4b5fd]/90">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="mt-3 text-sm text-white/65">
          This area is restricted to administrator accounts. Build out management tools here as needed.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
        >
          Back to site
        </Link>
      </div>
    </main>
  );
}
