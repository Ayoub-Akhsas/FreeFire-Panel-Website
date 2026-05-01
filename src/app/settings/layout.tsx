import type { Metadata } from "next";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";
import { requirePermission } from "@/lib/rbac";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Settings",
  description: "Account settings and preferences",
};

/** Matches fixed `TopNav` height so content is not covered by the blurred header (`py-4` + logo row). */
const TOP_NAV_OFFSET_CLASS = "pt-24";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission("settings.view");
  if (!user) redirect("/");

  return (
    <div className={`flex min-h-0 w-full flex-1 flex-col ${TOP_NAV_OFFSET_CLASS}`}>
      <div className="relative flex min-h-[calc(100dvh-6rem)] w-full flex-1 flex-row items-stretch pr-0 lg:pr-6">
        <UnifiedPageBackground />
        <SettingsSidebar />
        <div className="relative z-[1] min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</div>
      </div>
    </div>
  );
}
