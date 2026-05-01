import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";
import { getSessionUser } from "@/lib/sessionUser";
import { ProfileSidebar } from "@/components/profile/ProfileSidebar";

/** Matches fixed `TopNav` height so content is not covered by the blurred header (`py-4` + logo row). */
const TOP_NAV_OFFSET_CLASS = "pt-24";

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  const showSidebar = Boolean(user && user.role !== "ADMIN");

  return (
    <div className={`flex min-h-0 w-full flex-1 flex-col ${TOP_NAV_OFFSET_CLASS}`}>
      <div className="relative flex min-h-[calc(100dvh-6rem)] w-full flex-1 flex-col items-stretch gap-3 px-4 sm:px-6 lg:flex-row lg:gap-0 lg:pl-0 lg:pr-6">
        <UnifiedPageBackground />
        {showSidebar ? <ProfileSidebar /> : null}
        <div className="relative z-[1] min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

