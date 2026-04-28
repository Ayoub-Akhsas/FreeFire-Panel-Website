"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AUTH_CHANGED_EVENT, notifyAuthChanged } from "@/components/auth/authEvents";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export type SessionUser = {
  id: string;
  email: string;
  username: string | null;
  name: string | null;
  avatarUrl: string | null;
  role: "CLIENT" | "ADMIN";
};

type UserMenuProps = {
  onOpenLogin: () => void;
  /** Called when /api/auth/me returns a user (e.g. closes login modal if session was stale) */
  onAuthenticated?: () => void;
};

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

function IconChevron(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function UserMenu({ onOpenLogin, onAuthenticated }: UserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { credentials: "same-origin" });
        const d = (await r.json()) as { user: SessionUser | null };
        if (!cancelled) setUser(d.user ?? null);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onAuth = () => {
      void fetch("/api/auth/me", { credentials: "same-origin" })
        .then((r) => r.json())
        .then((d: { user: SessionUser | null }) => {
          setUser(d.user ?? null);
          if (d.user) onAuthenticated?.();
        })
        .catch(() => setUser(null));
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuth);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuth);
  }, [onAuthenticated]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    } finally {
      notifyAuthChanged();
      router.push("/");
      router.refresh();
    }
  };

  const displayName = user?.username ?? user?.name ?? user?.email?.split("@")[0] ?? "Account";

  /** Prefer server session over stale client state: avoids reopening login when already authenticated */
  const handleSignInClick = async () => {
    try {
      const r = await fetch("/api/auth/me", { credentials: "same-origin" });
      const d = (await r.json()) as { user: SessionUser | null };
      if (d.user) {
        setUser(d.user);
        setMenuOpen(true);
        onAuthenticated?.();
        return;
      }
    } catch {
      /* fall through to login modal */
    }
    onOpenLogin();
  };

  if (loading) {
    return (
      <div
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/40"
        aria-hidden
      >
        <span className="size-4 animate-pulse rounded-full bg-white/20" />
      </div>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={handleSignInClick}
        className={cx(
          "inline-flex h-9 items-center justify-center rounded-full border-0 px-4 py-0 text-sm font-medium leading-none transition",
          "bg-transparent text-white/80 hover:bg-white/5 hover:text-white",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
        )}
      >
        Sign in
      </button>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className={cx(
          "inline-flex h-9 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0 text-white transition",
          "hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
        )}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <span className="relative inline-flex size-7 shrink-0 overflow-hidden rounded-full bg-[#a020f0]/25 text-white">
          {user.avatarUrl ? (
            <Image src={user.avatarUrl} alt="" width={28} height={28} className="size-full object-cover" unoptimized />
          ) : (
            <span className="flex size-full items-center justify-center">
              <IconUser className="size-4" />
            </span>
          )}
        </span>
        <IconChevron className={cx("size-4 text-white/50 transition", menuOpen && "rotate-180")} />
      </button>

      {menuOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-[60] w-56 overflow-hidden rounded-xl border border-white/10 bg-[#0a0f18]/98 py-1 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl ring-1 ring-white/5"
        >
          <div className="border-b border-white/10 px-3 py-2.5">
            <p className="truncate text-sm font-medium text-white">{displayName}</p>
            <p className="truncate text-xs text-white/50">{user.email}</p>
          </div>
          <Link
            role="menuitem"
            href="/panel"
            className="block px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/5"
            onClick={() => setMenuOpen(false)}
          >
            Customer panel
          </Link>
          <Link
            role="menuitem"
            href="/profile"
            className="block px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/5"
            onClick={() => setMenuOpen(false)}
          >
            Profile
          </Link>
          {user.role === "ADMIN" ? (
            <Link
              role="menuitem"
              href="/settings"
              className="block px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/5"
              onClick={() => setMenuOpen(false)}
            >
              Settings
            </Link>
          ) : null}
          <div className="my-1 h-px bg-white/10" />
          <button
            type="button"
            role="menuitem"
            className="w-full px-3 py-2.5 text-left text-sm text-red-300/95 transition hover:bg-red-500/10"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
