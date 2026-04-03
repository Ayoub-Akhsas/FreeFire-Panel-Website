"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { SessionUser } from "@/components/auth/UserMenu";
import { notifyAuthChanged } from "@/components/auth/authEvents";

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

function IconStar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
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
  { href: "/settings/users", label: "Users", Icon: IconUsers },
  { href: "/settings/products", label: "Products", Icon: IconProducts },
  { href: "/settings/settings", label: "Settings", Icon: IconSettings },
] as const;

function navActive(pathname: string, href: string) {
  if (href === "/settings/profile") {
    return pathname === "/settings" || pathname.startsWith("/settings/profile");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function roleSubtitle(role: SessionUser["role"]) {
  return role === "ADMIN" ? "Administrator" : "Client";
}

export function SettingsSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { credentials: "same-origin" });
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

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    } finally {
      notifyAuthChanged();
      router.refresh();
      router.push("/");
    }
  };

  const displayName = user?.username ?? user?.name ?? user?.email?.split("@")[0] ?? "Guest";

  return (
    <aside
      className={cx(
        "flex w-[260px] shrink-0 flex-col self-stretch rounded-bl-2xl bg-[#5850EC] text-white shadow-[6px_0_32px_-8px_rgba(0,0,0,0.35)]",
        "min-h-0",
      )}
    >
      <div className="flex flex-1 flex-col px-4 pb-4 pt-6 sm:px-5">
        {/* Logo */}
        <Link href="/" className="pointer-events-auto flex items-center gap-2.5 text-white">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white text-base font-bold text-[#5850EC] shadow-sm">
            P
          </span>
          <span className="text-lg font-bold tracking-tight">Panel</span>
        </Link>

        {/* Search */}
        <div className="relative mt-6">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/70">
            <IconSearch className="size-4" />
          </span>
          <input
            type="search"
            placeholder="Search"
            className="w-full rounded-full border-0 bg-white/15 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/55 focus:outline-none focus:ring-2 focus:ring-white/40"
            aria-label="Search settings"
          />
        </div>

        {/* Nav */}
        <nav className="mt-8 flex flex-col gap-1" aria-label="Settings sections">
          {NAV.map(({ href, label, Icon }) => {
            const active = navActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={cx(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-white/20 text-white shadow-inner" : "text-white/90 hover:bg-white/10",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-[18px] shrink-0 opacity-95" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 pt-8">
          <Link
            href="/products"
            className="flex items-center justify-between rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-white/25"
          >
            Go Pro
            <IconStar className="size-4 text-amber-200" />
          </Link>

          <div className="h-px bg-white/20" />

          <div className="flex items-center gap-2.5">
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-white/25 bg-white/10">
              {user?.avatarUrl ? (
                <Image src={user.avatarUrl} alt="" width={40} height={40} className="size-full object-cover" unoptimized />
              ) : (
                <span className="flex size-full items-center justify-center text-white/80">
                  <IconUserPlaceholder className="size-5" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight">{displayName}</p>
              <p className="truncate text-xs text-white/70">{user ? roleSubtitle(user.role) : "Sign in to manage"}</p>
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="shrink-0 rounded-lg p-2 text-white/85 transition hover:bg-white/15 hover:text-white"
                aria-label="Log out"
              >
                <IconLogout className="size-5" />
              </button>
            ) : (
              <Link
                href="/login"
                className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-white/95 underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
