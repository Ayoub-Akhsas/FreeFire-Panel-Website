"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AUTH_CHANGED_EVENT } from "@/components/auth/authEvents";

type ApiNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function clampBadge(count: number) {
  if (count <= 0) return "";
  if (count > 9) return "9+";
  return String(count);
}

function formatTimeAgo(iso: string) {
  const date = new Date(iso);
  const sec = Math.round((Date.now() - date.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const abs = Math.abs(sec);

  if (abs < 60) return rtf.format(-sec, "second");
  const min = Math.round(sec / 60);
  if (Math.abs(min) < 60) return rtf.format(-min, "minute");
  const hr = Math.round(min / 60);
  if (Math.abs(hr) < 24) return rtf.format(-hr, "hour");
  const day = Math.round(hr / 24);
  if (Math.abs(day) < 7) return rtf.format(-day, "day");
  const wk = Math.round(day / 7);
  if (Math.abs(wk) < 5) return rtf.format(-wk, "week");
  const mo = Math.round(day / 30);
  if (Math.abs(mo) < 12) return rtf.format(-mo, "month");
  const yr = Math.round(day / 365);
  return rtf.format(-yr, "year");
}

function IconBell(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 01-6 0m6 0H9"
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
        d="M4 7a2 2 0 012-2h12a2 2 0 012 2v3a2 2 0 01-2 2 2 2 0 000 4 2 2 0 012 2v3a2 2 0 01-2 2H6a2 2 0 01-2-2v-3a2 2 0 012-2 2 2 0 000-4 2 2 0 01-2-2V7z"
      />
    </svg>
  );
}

function IconInfo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9h.01M11 12h1v7h1" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function typeIcon(type: string) {
  if (type.startsWith("ticket.")) return IconTicket;
  return IconInfo;
}

export function NotificationsBell() {
  const router = useRouter();
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const badge = useMemo(() => clampBadge(unreadCount), [unreadCount]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/notifications?limit=20", { credentials: "same-origin" });
      if (r.status === 401) {
        setAuthorized(false); // should never happen if auth check is correct, but safe
        return;
      }
      const d = (await r.json()) as { items: ApiNotification[]; unreadCount: number };
      setItems(d.items ?? []);
      setUnreadCount(d.unreadCount ?? 0);
    } finally {
      setLoading(false);
    }
  };

  const checkAuthAndSync = async () => {
    try {
      const r = await fetch("/api/auth/me", { credentials: "same-origin" });
      const d = (await r.json()) as { user: unknown | null };
      const isAuthed = Boolean(d.user);
      setAuthorized(isAuthed);

      if (!isAuthed) {
        setOpen(false);
        setItems([]);
        setUnreadCount(0);
        return;
      }

      await loadNotifications();
    } catch {
      setAuthorized(false);
      setOpen(false);
      setItems([]);
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    // On mount: check auth first, only then load notifications.
    void checkAuthAndSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    // Refresh when opening so unread badge is accurate.
    void loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const onAuthChanged = () => {
      void checkAuthAndSync();
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authorized) return;
    const id = window.setInterval(() => {
      void loadNotifications();
    }, 45_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized]);

  if (!authorized) return null;

  const markOneRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
        credentials: "same-origin",
      });
    } finally {
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "PATCH", credentials: "same-origin" });
    } finally {
      const now = new Date().toISOString();
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? now })));
      setUnreadCount(0);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cx(
          "relative inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition",
          "hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
        )}
        aria-label="Notifications"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <IconBell className="size-[18px] text-white/85" />
        {badge ? (
          <span className="absolute -right-1 -top-1 inline-flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold leading-none text-white shadow-[0_0_10px_rgba(239,68,68,0.55)]">
            {badge}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-[60] w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f18]/98 shadow-[0_20px_60px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl ring-1 ring-white/5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5">
            <div>
              <p className="text-sm font-semibold text-white">Notifications</p>
              <p className="text-xs text-white/50">{unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}</p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className={cx(
                "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                unreadCount === 0
                  ? "cursor-not-allowed text-white/25"
                  : "text-white/80 hover:bg-white/5 hover:text-white",
              )}
            >
              Mark all as read
            </button>
          </div>

          <div className="max-h-[70vh] overflow-auto">
            {loading ? (
              <div className="p-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex gap-3 rounded-xl px-3 py-3">
                    <div className="size-9 animate-pulse rounded-xl bg-white/10" />
                    <div className="min-w-0 flex-1">
                      <div className="h-3 w-40 animate-pulse rounded bg-white/10" />
                      <div className="mt-2 h-3 w-64 animate-pulse rounded bg-white/10" />
                    </div>
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-white/85">No notifications</p>
                <p className="mt-1 text-xs text-white/50">Ticket updates and important events will appear here.</p>
              </div>
            ) : (
              <div className="p-2">
                {items.map((n) => {
                  const unread = !n.readAt;
                  const Icon = typeIcon(n.type);
                  const content = (
                    <div
                      className={cx(
                        "group flex gap-3 rounded-2xl px-3 py-3 transition",
                        "hover:bg-white/[0.04]",
                      )}
                    >
                      <div
                        className={cx(
                          "flex size-9 shrink-0 items-center justify-center rounded-xl border",
                          unread
                            ? "border-[#a020f0]/35 bg-[#a020f0]/12 text-[#d7a6ff]"
                            : "border-white/10 bg-white/5 text-white/70",
                        )}
                      >
                        <Icon className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className={cx("truncate text-sm font-semibold", unread ? "text-white" : "text-white/80")}>
                            {n.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-white/45">{formatTimeAgo(n.createdAt)}</span>
                        </div>
                        <p className={cx("mt-0.5 line-clamp-2 text-xs", unread ? "text-white/70" : "text-white/55")}>
                          {n.message}
                        </p>
                      </div>

                      {unread ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#a020f0]" /> : null}
                    </div>
                  );

                  const onClick = async () => {
                    setOpen(false);
                    if (unread) await markOneRead(n.id);
                    if (n.link) {
                      router.push(n.link);
                      router.refresh();
                    }
                  };

                  return n.link ? (
                    <Link
                      key={n.id}
                      href={n.link}
                      onClick={(e) => {
                        e.preventDefault();
                        void onClick();
                      }}
                      className="block"
                      role="menuitem"
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      key={n.id}
                      type="button"
                      role="menuitem"
                      onClick={() => void onClick()}
                      className="block w-full text-left"
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

