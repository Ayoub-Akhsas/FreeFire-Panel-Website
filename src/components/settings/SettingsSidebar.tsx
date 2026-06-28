"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import type { SessionUser } from "@/components/auth/UserMenu";
import { notifyAuthChanged } from "@/components/auth/authEvents";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { roleLabel } from "@/lib/rbacShared";
import { normalizeRole, permissionAllowed, type AppPermission } from "@/lib/permissions";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function IconShield(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3l7 4v5c0 5-3.5 9-7 11-3.5-2-7-6-7-11V7l7-4z"
      />
    </svg>
  );
}

function IconProfile(props: React.SVGProps<SVGSVGElement>) {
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

function IconUsers(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
      />
    </svg>
  );
}

function IconProducts(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
      />
    </svg>
  );
}

function IconTickets(props: React.SVGProps<SVGSVGElement>) {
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

function IconDashboard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 13h6V4H4v9zM14 20h6V11h-6v9zM4 20h6v-5H4v5zM14 9h6V4h-6v5z" />
    </svg>
  );
}

function IconActivity(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}

function IconSettings(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconLogout(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

function IconUserPlaceholder(props: React.SVGProps<SVGSVGElement>) {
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

const NAV = [
  { href: "/settings/profile", label: "Profile", Icon: IconProfile },
  { href: "/settings/permissions", label: "Permissions", Icon: IconShield, ownerOnly: true as const },
  { href: "/settings/dashboard", label: "Dashboard", Icon: IconDashboard, permission: "analytics.view" },
  { href: "/settings/audit-logs", label: "Audit Logs", Icon: IconActivity, adminOnly: true as const },
  { href: "/settings/users", label: "Users", Icon: IconUsers, permission: "users.view" },
  { href: "/settings/products", label: "Products", Icon: IconProducts, permission: "products.view" },
  { href: "/settings/tickets", label: "Tickets", Icon: IconTickets, permission: "tickets.view" },
  { href: "/settings/downloads", label: "Downloads", Icon: IconDownload, permission: "downloads.view" },
  { href: "/settings/settings", label: "Settings", Icon: IconSettings, permission: "settings.view" },
] as const;

type NavItem = {
  href: string;
  label: string;
  Icon: (props: React.SVGProps<SVGSVGElement>) => React.JSX.Element;
  permission?: AppPermission;
  ownerOnly?: boolean;
  /** ADMIN + OWNER only (sensitive audit trail). */
  adminOnly?: boolean;
};

function navActive(pathname: string, href: string) {
  if (href === "/settings/profile") {
    return pathname === "/settings" || pathname.startsWith("/settings/profile");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function IconMenu(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function IconClose(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function SidebarContent({
  visibleNav,
  pathname,
  user,
  displayName,
  handleLogout,
  onLinkClick,
}: {
  visibleNav: NavItem[];
  pathname: string;
  user: SessionUser | null;
  displayName: string;
  handleLogout: () => void;
  onLinkClick?: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
          <IconSearch className="size-4" />
        </span>
        <input
          type="search"
          placeholder="Search"
          className="w-full rounded-full border border-white/10 bg-black/25 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30"
          aria-label="Search settings"
        />
      </div>

      <nav className="mt-8 flex flex-col gap-1" aria-label="Settings sections">
        {visibleNav.map(({ href, label, Icon }) => {
          const active = navActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onLinkClick}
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

      <div className="mt-auto flex flex-col gap-4 border-t border-white/10 pt-6">
        <div className="flex items-center gap-2.5">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5">
            {user?.avatarUrl ? (
              <Image src={user.avatarUrl} alt="" width={40} height={40} className="size-full object-cover" unoptimized />
            ) : (
              <span className="flex size-full items-center justify-center text-white/80">
                <IconUserPlaceholder className="size-5" />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight text-white">{displayName}</p>
            <p className="truncate text-xs text-white/55">{user ? roleLabel(user.role) : "Sign in to manage"}</p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={() => { handleLogout(); onLinkClick?.(); }}
              className="shrink-0 rounded-lg p-2 text-white/65 transition hover:bg-white/10 hover:text-white"
              aria-label="Log out"
            >
              <IconLogout className="size-5" />
            </button>
          ) : (
            <Link
              href="/login"
              onClick={onLinkClick}
              className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-white/95 underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" });
        const d = (await r.json()) as { user: SessionUser | null };
        if (!cancelled) setUser(d.user ?? null);
      } catch {
        if (!cancelled) setUser(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [mobileOpen]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch(API_ENDPOINTS.AUTH.LOGOUT, { method: "POST", credentials: "same-origin" });
    } finally {
      notifyAuthChanged();
      router.refresh();
      router.push("/");
    }
  }, [router]);

  const displayName = user?.username ?? user?.name ?? user?.email?.split("@")[0] ?? "Guest";

  const visibleNav = (NAV as readonly NavItem[]).filter((item) => {
    if (item.ownerOnly && normalizeRole(user?.role) !== "OWNER") return false;
    if (item.adminOnly && !["ADMIN", "OWNER"].includes(normalizeRole(user?.role))) return false;
    if (!item.permission) return true;
    return permissionAllowed(user?.role, user?.permissions, item.permission as AppPermission);
  });

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      {/* Mobile toggle button — fixed at top-left of settings area */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        className={cx(
          "fixed left-3 top-[76px] z-[41] inline-flex size-10 items-center justify-center rounded-xl lg:hidden",
          "bg-[#0a0f18]/90 text-white/80 ring-1 ring-white/10 backdrop-blur-md",
          "transition hover:bg-white/10 hover:text-white",
        )}
        aria-label={mobileOpen ? "Close settings menu" : "Open settings menu"}
      >
        {mobileOpen ? <IconClose className="size-5" /> : <IconMenu className="size-5" />}
      </button>

      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[40] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Close settings menu"
            onClick={closeMobile}
          />
          <aside
            className={cx(
              "absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto pt-[88px] text-white",
              settingsPanelSurfaceClass,
            )}
          >
            <SidebarContent
              visibleNav={visibleNav as NavItem[]}
              pathname={pathname}
              user={user}
              displayName={displayName}
              handleLogout={() => void handleLogout()}
              onLinkClick={closeMobile}
            />
          </aside>
        </div>
      )}

      {/* Desktop sidebar — hidden on mobile */}
      <aside
        className={cx(
          "hidden lg:flex w-[260px] shrink-0 flex-col self-stretch overflow-hidden text-white",
          "relative z-[1] rounded-tl-none rounded-bl-none rounded-tr-2xl rounded-br-2xl",
          settingsPanelSurfaceClass,
          "min-h-0",
        )}
      >
        <SidebarContent
          visibleNav={visibleNav as NavItem[]}
          pathname={pathname}
          user={user}
          displayName={displayName}
          handleLogout={() => void handleLogout()}
        />
      </aside>
    </>
  );
}
