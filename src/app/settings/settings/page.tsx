import type { Metadata } from "next";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

export const metadata: Metadata = {
  title: "App settings · Settings",
  description: "Application preferences",
};

export default function SettingsAppPage() {
  return (
    <div className="relative isolate min-h-full overflow-x-hidden text-white">
      <UnifiedPageBackground />
      <div className="relative mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-white/65">
          General application preferences and notifications can be configured here when you add those options.
        </p>
      </div>
    </div>
  );
}
