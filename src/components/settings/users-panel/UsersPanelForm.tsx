"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import {
  USERS_PANEL_STORAGE_KEY,
  defaultUsersPanelPrefs,
  parseUsersPanelPrefs,
  type UsersPanelPrefs,
} from "@/lib/usersPanelPrefs";
import { AddNewUserModal, type NewPanelUserPayload } from "@/components/settings/users-panel/AddNewUserModal";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";
import { SkeletonTableRows, EmptyState } from "@/components/ui/Skeletons";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

/** Mirrors the external Windows panel fields; wire to your API later. */
export type PanelDirectoryUser = {
  id: string;
  username: string;
  role: "CLIENT" | "ADMIN";
  email: string | null;
  sid: string | null;
  ipAddress: string | null;
  subscription: string;
  deviceLimit: number;
  banActive: boolean;
  pauseActive: boolean;
  expiryDate: string | null;
  /** When true, expiry countdown starts after first login (may have null expiryDate until then). */
  freezeExpiryUntilFirstLogin: boolean;
  /** Blocks access to the external user panel (credentials). */
  panelAccessDisabled: boolean;
  lastLogin: string | null;
  note: string | null;
};

const DEMO_ROWS: PanelDirectoryUser[] = [
  {
    id: "1",
    username: "robinss01",
    role: "CLIENT",
    email: null,
    sid: null,
    ipAddress: null,
    subscription: "Default",
    deviceLimit: 2,
    banActive: false,
    pauseActive: false,
    expiryDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    freezeExpiryUntilFirstLogin: false,
    panelAccessDisabled: false,
    lastLogin: null,
    note: null,
  },
];

function normalizePanelRow(raw: Partial<PanelDirectoryUser> & Pick<PanelDirectoryUser, "id" | "username">): PanelDirectoryUser {
  return {
    id: raw.id,
    username: raw.username,
    role: raw.role === "ADMIN" ? "ADMIN" : "CLIENT",
    email: raw.email ?? null,
    sid: raw.sid ?? null,
    ipAddress: raw.ipAddress ?? null,
    subscription: typeof raw.subscription === "string" ? raw.subscription : "Default",
    deviceLimit: typeof raw.deviceLimit === "number" ? raw.deviceLimit : 1,
    banActive: Boolean(raw.banActive),
    pauseActive: Boolean(raw.pauseActive),
    expiryDate: raw.expiryDate ?? null,
    freezeExpiryUntilFirstLogin: Boolean(raw.freezeExpiryUntilFirstLogin),
    panelAccessDisabled: Boolean(raw.panelAccessDisabled),
    lastLogin: raw.lastLogin ?? null,
    note: raw.note ?? null,
  };
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30";

const STORAGE_PANEL_ROWS = "ffp-users-panel-directory-v1";

function loadRows(): PanelDirectoryUser[] {
  if (typeof window === "undefined") return DEMO_ROWS;
  try {
    const raw = localStorage.getItem(STORAGE_PANEL_ROWS);
    if (!raw) return DEMO_ROWS;
    const parsed = JSON.parse(raw) as Partial<PanelDirectoryUser>[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEMO_ROWS;
    return parsed.map((r, i) =>
      normalizePanelRow({
        ...r,
        id: typeof r.id === "string" ? r.id : `row-${i}`,
        username: typeof r.username === "string" ? r.username : "unknown",
      }),
    );
  } catch {
    return DEMO_ROWS;
  }
}

function saveRows(rows: PanelDirectoryUser[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_PANEL_ROWS, JSON.stringify(rows));
}

function formatExpiry(iso: string | null) {
  if (!iso) return { line: "—", sub: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { line: "—", sub: "" };
  const line = d.toLocaleString(undefined, {
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  const ms = d.getTime() - Date.now();
  const days = Math.ceil(ms / (24 * 60 * 60 * 1000));
  const sub =
    days > 0 ? `${days} day${days === 1 ? "" : "s"} left` : days === 0 ? "Expires today" : "Expired";
  return { line, sub };
}

function formatExpiryCell(r: PanelDirectoryUser) {
  if (r.freezeExpiryUntilFirstLogin && !r.expiryDate) {
    return { line: "Pending first login", sub: "Expiry starts after first login" };
  }
  if (!r.expiryDate) return { line: "—", sub: "" };
  return formatExpiry(r.expiryDate);
}

/** Used by Delete Expired: must match “no date / pending” rows we never treat as expired. */
function isPanelUserExpired(r: PanelDirectoryUser, nowMs: number): boolean {
  if (r.freezeExpiryUntilFirstLogin && !r.expiryDate) return false;
  const raw = r.expiryDate;
  if (raw == null) return false;
  const s = typeof raw === "string" ? raw.trim() : String(raw);
  if (s === "" || s.toLowerCase() === "null") return false;
  const t = new Date(s).getTime();
  if (Number.isNaN(t)) return false;
  return t < nowMs;
}

function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
    </svg>
  );
}

function StatusPill({ ok, okLabel, badLabel }: { ok: boolean; okLabel: string; badLabel: string }) {
  return (
    <span
      className={cx(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1",
        ok
          ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/35"
          : "bg-rose-500/15 text-rose-300 ring-rose-500/35",
      )}
    >
      {ok ? okLabel : badLabel}
    </span>
  );
}

export function UsersPanelForm() {
  const [ready, setReady] = useState(false);
  const [canViewUsers, setCanViewUsers] = useState(false);
  const [managerName, setManagerName] = useState("");

  const [rows, setRows] = useState<PanelDirectoryUser[]>(DEMO_ROWS);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [prefs, setPrefs] = useState<UsersPanelPrefs>(defaultUsersPanelPrefs);
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteExpiredMessage, setDeleteExpiredMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "include" });
        const d = (await r.json()) as {
          user: {
            role?: string;
            username?: string;
            name?: string | null;
            email?: string;
            permissions?: AppPermission[];
          } | null;
        };
        if (cancelled) return;
        const role = (d.user?.role as AppRole | undefined) ?? "CLIENT";
        setCanViewUsers(permissionAllowed(role, d.user?.permissions, "users.view"));
        const u = d.user;
        if (u) {
          const display =
            u.name?.trim() ||
            u.username ||
            (u.email ? u.email.split("@")[0] : "") ||
            "Admin";
          setManagerName(display);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !canViewUsers) return;
    setRows(loadRows());
    setPrefs(parseUsersPanelPrefs(localStorage.getItem(USERS_PANEL_STORAGE_KEY)));
  }, [canViewUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const note = (r.note ?? "").toLowerCase();
      const em = (r.email ?? "").toLowerCase();
      return r.username.toLowerCase().includes(q) || note.includes(q) || em.includes(q);
    });
  }, [rows, search]);

  const allSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((r) => r.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const persistRows = useCallback((next: PanelDirectoryUser[]) => {
    setRows(next);
    saveRows(next);
  }, []);

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "panel-users.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }, [rows]);

  const handleImport = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result)) as Partial<PanelDirectoryUser>[];
          if (!Array.isArray(data)) return;
          persistRows(
            data.map((row, i) =>
              normalizePanelRow({
                ...row,
                id: typeof row.id === "string" ? row.id : `imp-${i}`,
                username: typeof row.username === "string" ? row.username : `user-${i}`,
              }),
            ),
          );
        } catch {
          /* ignore */
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [persistRows]);

  const handleDeleteExpired = useCallback(() => {
    const now = Date.now();
    const next = rows.filter((r) => !isPanelUserExpired(r, now));
    const removed = rows.length - next.length;
    persistRows(next);
    setSelected((sel) => new Set([...sel].filter((id) => next.some((r) => r.id === id))));
    setDeleteExpiredMessage(
      removed === 0 ? "No expired users to remove." : `Removed ${removed} expired user${removed === 1 ? "" : "s"}.`,
    );
    window.setTimeout(() => setDeleteExpiredMessage(null), 4500);
  }, [rows, persistRows]);

  const handleAddFromModal = useCallback(
    (payload: NewPanelUserPayload) => {
      const id = `local-${Date.now()}`;
      persistRows([
        ...rows,
        normalizePanelRow({
          id,
          username: payload.username,
          role: "CLIENT",
          email: payload.email,
          sid: null,
          ipAddress: null,
          subscription: payload.subscription,
          deviceLimit: payload.deviceLimit,
          banActive: false,
          pauseActive: false,
          expiryDate: payload.expiryDate,
          freezeExpiryUntilFirstLogin: payload.freezeExpiryUntilFirstLogin,
          panelAccessDisabled: payload.panelAccessDisabled,
          lastLogin: null,
          note: null,
        }),
      ]);
    },
    [rows, persistRows],
  );

  const saveWebsitePrefs = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      localStorage.setItem(USERS_PANEL_STORAGE_KEY, JSON.stringify(prefs));
      setPrefsSaved(true);
      window.setTimeout(() => setPrefsSaved(false), 2400);
    },
    [prefs],
  );

  if (!ready) {
    return (
      <div className="relative mx-auto w-full max-w-[120rem] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <div className="space-y-2 mb-8">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
          <div className="border-b border-white/[0.07] p-4">
            <div className="h-10 w-full animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
          <table className="w-full"><tbody><SkeletonTableRows columns={13} rows={3} /></tbody></table>
        </div>
      </div>
    );
  }

  if (!canViewUsers) {
    return (
      <div className="relative mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Users Panel</h1>
        <p className="mt-3 text-sm text-white/65">
          You need administrator access to manage the external panel directory.
        </p>
        <Link
          href="/settings/profile"
          className="mt-6 inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
        >
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[120rem] px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Users</h1>
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300 ring-1 ring-emerald-500/40">
              New
            </span>
          </div>
          <p className="mt-1 text-sm text-white/70">
            Managing users for <span className="font-medium text-[#b8f0d0]">{managerName}</span>
          </p>
          <p className="mt-2 max-w-2xl text-xs text-white/45">
            This view mirrors your external Windows panel. Data below is stored in this browser until you connect an
            API. Website accounts live in{" "}
            <Link href="/settings/users" className="text-[#b8f0d0] underline-offset-4 hover:underline">
              Settings → Users
            </Link>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <a
            href="#"
            className="inline-flex rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
            onClick={(e) => e.preventDefault()}
          >
            Documentation
          </a>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0e6b36] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/25 transition hover:bg-[#0a5529]"
          >
            <IconPlus className="size-4" />
            Add User
          </button>
        </div>
      </div>

      <div className={cx("mt-8 overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
        <div className="border-b border-white/10 p-4 sm:p-5">
          <label className="relative block">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0e6b36]/45">
              <IconSearch className="size-4" />
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by username or note..."
              className={cx(inputClass, "pl-10")}
              autoComplete="off"
            />
          </label>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleImport}
              className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10"
            >
              <svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
              Import
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10"
            >
              <svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
              Export
            </button>
            <button
              type="button"
              onClick={handleDeleteExpired}
              className="inline-flex items-center rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              <svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
              Delete Expired
            </button>
          </div>
          {deleteExpiredMessage ? (
            <p className="mt-2 text-right text-sm text-white/70" role="status">
              {deleteExpiredMessage}
            </p>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1280px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.015]">
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="size-4 rounded border-white/25 bg-black/40 text-[#0e6b36] focus:ring-[#0e6b36]/50"
                    aria-label="Select all"
                  />
                </th>
                {(
                  [
                    "Username",
                    "Email",
                    "Role",
                    "Panel access",
                    "SID",
                    "IP address",
                    "Subscription",
                    "Device limit",
                    "Ban status",
                    "Pause status",
                    "Expiry date",
                    "Last login",
                    "Note",
                  ] as const
                ).map((label) => (
                  <th
                    key={label}
                    className="whitespace-nowrap px-3 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-5 py-16 text-center">
                    <EmptyState title="No users found" description="No users match your search criteria." />
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const exp = formatExpiryCell(r);
                  return (
                    <tr key={r.id} className="group border-b border-white/[0.05] transition-colors duration-150 hover:bg-white/[0.025]">
                      <td className="px-3 py-3 align-middle">
                        <input
                          type="checkbox"
                          checked={selected.has(r.id)}
                          onChange={() => toggleOne(r.id)}
                          className="size-4 rounded border-white/25 bg-black/40 text-[#0e6b36] focus:ring-[#0e6b36]/50"
                          aria-label={`Select ${r.username}`}
                        />
                      </td>
                      <td className="px-3 py-3 font-medium text-white">{r.username}</td>
                      <td className="max-w-[140px] truncate px-3 py-3 text-white/70" title={r.email ?? undefined}>
                        {r.email ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cx(
                            "rounded-full px-2 py-0.5 text-xs font-medium ring-1",
                            r.role === "ADMIN"
                              ? "bg-[#0e6b36]/20 text-[#b8f0d0] ring-[#0e6b36]/40"
                              : "bg-white/10 text-white/80 ring-white/15",
                          )}
                        >
                          {r.role === "ADMIN" ? "Admin" : "Client"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {r.panelAccessDisabled ? (
                          <span className="inline-flex rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-200 ring-1 ring-amber-500/35">
                            Disabled
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/35">
                            Allowed
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-white/60">{r.sid ?? "—"}</td>
                      <td className="px-3 py-3 text-white/60">{r.ipAddress ?? "—"}</td>
                      <td className="px-3 py-3 text-white/90">{r.subscription}</td>
                      <td className="px-3 py-3 tabular-nums text-white/90">
                        {r.deviceLimit === -1 ? "∞" : r.deviceLimit}
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill ok={!r.banActive} okLabel="Active" badLabel="Banned" />
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill ok={!r.pauseActive} okLabel="Active" badLabel="Paused" />
                      </td>
                      <td className="px-3 py-3 text-white/90">
                        {exp.line !== "—" ? (
                          <>
                            <div>{exp.line}</div>
                            {exp.sub ? <div className="text-xs text-white/45">{exp.sub}</div> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-3 text-white/60">{r.lastLogin ?? "—"}</td>
                      <td className="max-w-[140px] truncate px-3 py-3 text-white/60" title={r.note ?? undefined}>
                        {r.note ?? "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <details className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
        <summary className="cursor-pointer text-sm font-medium text-white/85">
          Website sync (Settings → Users table)
        </summary>
        <form onSubmit={saveWebsitePrefs} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Rows per page
            </span>
            <select
              value={prefs.rowsPerPage}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  rowsPerPage: Number(e.target.value) as UsersPanelPrefs["rowsPerPage"],
                }))
              }
              className={cx(inputClass, "cursor-pointer [&>option]:bg-[#111827]")}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Default sort
            </span>
            <select
              value={prefs.defaultSort}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  defaultSort: e.target.value as UsersPanelPrefs["defaultSort"],
                }))
              }
              className={cx(inputClass, "cursor-pointer [&>option]:bg-[#111827]")}
            >
              <option value="username">Username</option>
              <option value="email">Email</option>
              <option value="name">Full name</option>
            </select>
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 hover:bg-[#0a5529]"
            >
              <svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
              Save website prefs
            </button>
            {prefsSaved ? (
              <span className="text-sm text-emerald-400/90">Saved.</span>
            ) : null}
          </div>
        </form>
      </details>

      <AddNewUserModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddFromModal}
      />
    </div>
  );
}
