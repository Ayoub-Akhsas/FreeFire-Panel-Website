"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function navActive(pathname: string, href: string) {
  if (href === "/profile") return pathname === "/profile";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function IconUser(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function IconTicket(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v2.1a1.9 1.9 0 0 0 0 3.8v2.1A2.5 2.5 0 0 1 16.5 18h-9A2.5 2.5 0 0 1 5 15.5v-2.1a1.9 1.9 0 0 0 0-3.8V7.5Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v1.2M12 10.8V12M12 13.6v1.2" />
    </svg>
  );
}

function IconDownload(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 10l5 5 5-5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V3" />
    </svg>
  );
}

const NAV = [
  { href: "/profile", label: "Profile", Icon: IconUser },
  { href: "/profile/tickets", label: "Tickets", Icon: IconTicket },
  { href: "/profile/downloads", label: "Downloads", Icon: IconDownload },
] as const;

export function ProfileSidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" });
        const d = (await r.json()) as { user: { role?: string } | null };
        if (!cancelled) setRole(d.user?.role ?? null);
      } catch {
        if (!cancelled) setRole(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleNav = useMemo(() => {
    if (role === "OWNER") return NAV;
    return NAV.filter((i) => i.href !== "/profile/downloads");
  }, [role]);

  return (
    <>
      {/* Mobile: horizontal tab bar */}
      <nav
        className={cx(
          "relative z-[1] flex gap-1 rounded-xl p-1 lg:hidden",
          settingsPanelSurfaceClass,
        )}
        aria-label="Profile sections"
      >
        {visibleNav.map(({ href, label, Icon }) => {
          const active = navActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={cx(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-black/25 text-white ring-1 ring-[#0e6b36]/25"
                  : "text-white/65 hover:bg-white/[0.04] hover:text-white",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-[18px] shrink-0 opacity-90" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop: vertical sidebar */}
      <aside
        className={cx(
          "hidden lg:flex w-[240px] shrink-0 flex-col self-stretch overflow-hidden text-white",
          "relative z-[1] rounded-tl-none rounded-bl-none rounded-tr-2xl rounded-br-2xl",
          settingsPanelSurfaceClass,
          "min-h-0",
        )}
      >
        <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
            Account
          </p>

          <nav className="mt-4 flex flex-col gap-1" aria-label="Profile sections">
            {visibleNav.map(({ href, label, Icon }) => {
              const active = navActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cx(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "border border-white/10 bg-black/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-[#0e6b36]/25"
                      : "border border-transparent text-white/75 hover:border-white/5 hover:bg-white/[0.04] hover:text-white",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-[18px] shrink-0 opacity-90" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}

