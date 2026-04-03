import type { Metadata } from "next";
import Link from "next/link";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

export const metadata: Metadata = {
  title: "Products · Settings",
  description: "Products overview",
};

export default function SettingsProductsPage() {
  return (
    <div className="relative isolate min-h-full overflow-x-hidden text-white">
      <UnifiedPageBackground />
      <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <p className="mt-2 text-sm text-white/65">
          Browse the catalog or manage product-related options from here.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex rounded-xl bg-[#a020f0] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#a020f0]/20 transition hover:bg-[#8b1bd4]"
          >
            Shop products
          </Link>
          <Link
            href="/panel"
            className="inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
          >
            Customer panel
          </Link>
        </div>
      </div>
    </div>
  );
}
