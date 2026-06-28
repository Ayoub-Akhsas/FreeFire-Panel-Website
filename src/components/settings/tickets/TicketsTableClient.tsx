"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";
import { SkeletonTableRows, EmptyState, AlertBanner } from "@/components/ui/Skeletons";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type TicketStatus = "OPEN" | "PENDING" | "ANSWERED" | "CLOSED";

type TicketRow = {
  id: string;
  status: TicketStatus;
  remark: string;
  productId: string | null;
  productName: string;
  productPriceCents: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  user: { id: string; email: string; username: string; name: string | null; role: AppRole };
};

function formatMoney(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function statusPill(status: TicketStatus) {
  if (status === "CLOSED") {
    return {
      label: "Closed",
      className: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/20",
      dot: "bg-emerald-400",
    };
  }
  if (status === "ANSWERED") {
    return {
      label: "Answered",
      className: "bg-sky-500/10 text-sky-300 ring-sky-400/20",
      dot: "bg-sky-400",
    };
  }
  if (status === "OPEN") {
    return {
      label: "Open",
      className: "bg-indigo-500/10 text-indigo-300 ring-indigo-400/20",
      dot: "bg-indigo-400",
    };
  }
  return {
    label: "Pending",
    className: "bg-teal-500/10 text-teal-300 ring-teal-400/20",
    dot: "bg-teal-400",
  };
}


const actionBtnBase =
  "inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-[11px] font-semibold ring-1 transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40";

export function TicketsTableClient() {
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<AppRole>("CLIENT");
  const [permissions, setPermissions] = useState<AppPermission[] | undefined>(undefined);
  const [items, setItems] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canView = permissionAllowed(role, permissions, "tickets.view");
  const canReply = permissionAllowed(role, permissions, "tickets.reply");
  const canClose = permissionAllowed(role, permissions, "tickets.close");
  const canDelete = permissionAllowed(role, permissions, "tickets.delete");

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
        const res = await fetch(API_ENDPOINTS.TICKETS.BASE, { method: "GET" });
      const data = (await res.json().catch(() => ({}))) as { items?: TicketRow[]; error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to load tickets");
        setItems([]);
        setLoading(false);
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setLoading(false);
    } catch {
      setError("Failed to load tickets");
      setItems([]);
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "include" });
        const data = (await res.json().catch(() => ({}))) as {
          user?: { role?: AppRole; permissions?: AppPermission[] } | null;
        };
        if (cancelled) return;
        setRole(data.user?.role ?? "CLIENT");
        setPermissions(Array.isArray(data.user?.permissions) ? data.user?.permissions : undefined);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready || !canView) return;
    void refresh();
  }, [ready, canView]);

  const rows = useMemo(() => items, [items]);

  async function setStatus(id: string, status: TicketStatus) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.DETAIL(encodeURIComponent(id)), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to update ticket");
        setBusyId(null);
        return;
      }
      setItems((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      if (status === "CLOSED") setNotice("Ticket closed.");
      else if (status === "ANSWERED") setNotice("Ticket marked as answered.");
      else if (status === "OPEN") setNotice("Ticket marked as open.");
      else setNotice("Ticket marked as pending.");
      setBusyId(null);
    } catch {
      setError("Failed to update ticket");
      setBusyId(null);
    }
  }

  async function deleteTicket(id: string) {
    const ok = window.confirm("Delete this ticket? This cannot be undone.");
    if (!ok) return;
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.DETAIL(encodeURIComponent(id)), { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to delete ticket");
        setBusyId(null);
        return;
      }
      setItems((prev) => prev.filter((t) => t.id !== id));
      setNotice("Ticket deleted.");
      setBusyId(null);
    } catch {
      setError("Failed to delete ticket");
      setBusyId(null);
    }
  }

  return (
    <div className="p-6 sm:p-8">
      {!ready && (
        <div className="flex items-center gap-3 py-8">
          <div className="size-5 animate-spin rounded-full border-2 border-white/20 border-t-teal-400" />
          <p className="text-sm text-white/50">Loading…</p>
        </div>
      )}
      {ready && !canView && (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
          <svg className="size-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
          <p className="text-sm text-white/55">You do not have permission to view tickets.</p>
        </div>
      )}
      {!canView ? null : (
        <>
          {/* Header */}
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Tickets</h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/55">
              Manage support tickets created from the Live Support button.
            </p>
          </div>

          {error && <div className="mt-5"><AlertBanner type="error" message={error} /></div>}
          {notice && <div className="mt-5"><AlertBanner type="success" message={notice} /></div>}

          <div className={cx("mt-6 overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
            {/* Table header bar */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-teal-500/10 ring-1 ring-teal-400/20">
                  <svg className="size-4 text-teal-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.75 4.5h16.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white/90">All tickets</p>
                  <p className="text-xs text-white/45">
                    {loading ? "Loading…" : `${rows.length} ticket${rows.length === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void refresh()}
                disabled={loading}
                className="group inline-flex items-center gap-2 rounded-xl bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/80 ring-1 ring-white/[0.08] transition-all duration-200 hover:bg-white/[0.08] hover:text-white hover:ring-white/15 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
              >
                <svg
                  className={cx("size-3.5 text-white/50 transition-transform group-hover:text-white/70", loading && "animate-spin")}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                </svg>
                Refresh
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-white/[0.015]">
                    {[
                      "Ticket ID",
                      "User",
                      "Product",
                      "Price",
                      "Remark",
                      "Status",
                      "Created At",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <SkeletonTableRows columns={8} rows={4} />
                  ) : rows.length === 0 ? (
                    <tr>
                      <td className="px-5 py-2" colSpan={8}>
                        <EmptyState title="No tickets yet" description="Tickets from Live Support will appear here." />
                      </td>
                    </tr>
                  ) : (
                    rows.map((t) => {
                      const pill = statusPill(t.status);
                      const userLabel = t.user.name || t.user.username || t.user.email;
                      const busy = busyId === t.id;
                      return (
                        <tr
                          key={t.id}
                          className="group border-b border-white/[0.05] transition-colors duration-150 last:border-0 hover:bg-white/[0.025]"
                        >
                          <td className="px-5 py-4">
                            <span className="rounded-md bg-white/[0.04] px-2 py-0.5 font-mono text-xs text-white/60 ring-1 ring-white/[0.06]">
                              {t.id.slice(0, 8)}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-white/90">{userLabel}</p>
                            <p className="mt-0.5 text-xs text-white/40">{t.user.email}</p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-white/90">{t.productName}</p>
                            <p className="mt-0.5 text-xs text-white/40">
                              {t.productId ?? "Deleted product"}
                            </p>
                          </td>
                          <td className="px-5 py-4 tabular-nums text-white/75">
                            {formatMoney(t.productPriceCents, t.currency)}
                          </td>
                          <td className="px-5 py-4">
                            <p className="max-w-[420px] truncate text-white/70" title={t.remark}>
                              {t.remark}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={cx(
                                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
                                pill.className,
                              )}
                            >
                              <span className={cx("size-1.5 rounded-full", pill.dot)} />
                              {pill.label}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs text-white/50">{formatDateTime(t.createdAt)}</td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <Link
                                href={`/settings/tickets/${encodeURIComponent(t.id)}`}
                                className={cx(
                                  actionBtnBase,
                                  "bg-teal-500/10 text-teal-200 ring-teal-400/20 hover:bg-teal-500/20 hover:ring-teal-400/30",
                                )}
                              >
                                Chat
                              </Link>
                              <button
                                type="button"
                                onClick={() => void setStatus(t.id, "PENDING")}
                                disabled={busy || !canReply}
                                className={cx(
                                  actionBtnBase,
                                  "bg-white/[0.04] text-white/70 ring-white/[0.08] hover:bg-white/[0.08] hover:text-white/90",
                                )}
                              >
                                Pending
                              </button>
                              <button
                                type="button"
                                onClick={() => void setStatus(t.id, "ANSWERED")}
                                disabled={busy || !canReply}
                                className={cx(
                                  actionBtnBase,
                                  "bg-sky-500/10 text-sky-200 ring-sky-400/20 hover:bg-sky-500/20 hover:ring-sky-400/30",
                                )}
                              >
                                Answered
                              </button>
                              <button
                                type="button"
                                onClick={() => void setStatus(t.id, "OPEN")}
                                disabled={busy || !canReply}
                                className={cx(
                                  actionBtnBase,
                                  "bg-indigo-500/10 text-indigo-200 ring-indigo-400/20 hover:bg-indigo-500/20 hover:ring-indigo-400/30",
                                )}
                              >
                                Reopen
                              </button>
                              <button
                                type="button"
                                onClick={() => void setStatus(t.id, "CLOSED")}
                                disabled={busy || !canClose}
                                className={cx(
                                  actionBtnBase,
                                  "bg-emerald-500/10 text-emerald-200 ring-emerald-400/20 hover:bg-emerald-500/20 hover:ring-emerald-400/30",
                                )}
                              >
                                Close
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteTicket(t.id)}
                                disabled={busy || !canDelete}
                                className={cx(
                                  actionBtnBase,
                                  "bg-rose-500/10 text-rose-200 ring-rose-400/20 hover:bg-rose-500/20 hover:ring-rose-400/30",
                                )}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
