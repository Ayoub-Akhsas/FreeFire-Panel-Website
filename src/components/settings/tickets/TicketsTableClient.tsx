"use client";

import { useEffect, useMemo, useState } from "react";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type TicketStatus = "PENDING" | "CLOSED";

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
      className: "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25",
      dot: "bg-emerald-300",
    };
  }
  return {
    label: "Pending",
    className: "bg-[#a020f0]/12 text-[#e9d5ff] ring-[#a020f0]/30",
    dot: "bg-[#d8b4fe]",
  };
}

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
      const res = await fetch("/api/tickets", { method: "GET" });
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
        const res = await fetch("/api/auth/me", { credentials: "include" });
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
      const res = await fetch(`/api/tickets/${encodeURIComponent(id)}`, {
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
      setNotice(status === "CLOSED" ? "Ticket closed." : "Ticket marked as pending.");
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
      const res = await fetch(`/api/tickets/${encodeURIComponent(id)}`, { method: "DELETE" });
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
      {!ready ? <p className="text-sm text-white/60">Loading…</p> : null}
      {ready && !canView ? (
        <p className="mt-3 text-sm text-white/65">You do not have permission to view tickets.</p>
      ) : null}
      {!canView ? null : (
        <>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Tickets</h1>
        <p className="max-w-2xl text-sm text-white/65">
          Manage support tickets created from the Live Support button.
        </p>
      </div>

      {error ? (
        <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="mt-6 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </p>
      ) : null}

      <div className={cx("mt-6 overflow-hidden rounded-2xl backdrop-blur", settingsPanelSurfaceClass)}>
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-white/90">All tickets</p>
            <p className="mt-1 text-xs text-white/55">
              {loading ? "Loading…" : `${rows.length} ticket${rows.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-60"
          >
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-black/20">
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
                    className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-white/60" colSpan={8}>
                    Loading tickets…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-white/60" colSpan={8}>
                    No tickets yet.
                  </td>
                </tr>
              ) : (
                rows.map((t) => {
                  const pill = statusPill(t.status);
                  const userLabel = t.user.name || t.user.username || t.user.email;
                  const busy = busyId === t.id;
                  return (
                    <tr key={t.id} className="border-b border-white/10 last:border-0 hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-mono text-xs text-white/80">{t.id}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-white/90">{userLabel}</p>
                        <p className="mt-0.5 text-xs text-white/55">{t.user.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-white/90">{t.productName}</p>
                        <p className="mt-0.5 text-xs text-white/55">
                          {t.productId ?? "Deleted product"}
                        </p>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-white/80">
                        {formatMoney(t.productPriceCents, t.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[420px] truncate text-white/80" title={t.remark}>
                          {t.remark}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cx(
                            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1",
                            pill.className,
                          )}
                        >
                          <span className={cx("inline-block size-1.5 rounded-full", pill.dot)} />
                          {pill.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white/65">{formatDateTime(t.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void setStatus(t.id, "PENDING")}
                            disabled={busy || !canReply}
                            className="inline-flex items-center justify-center rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-60"
                          >
                            Mark pending
                          </button>
                          <button
                            type="button"
                            onClick={() => void setStatus(t.id, "CLOSED")}
                            disabled={busy || !canClose}
                            className="inline-flex items-center justify-center rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/20 transition hover:bg-emerald-500/15 disabled:opacity-60"
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteTicket(t.id)}
                            disabled={busy || !canDelete}
                            className="inline-flex items-center justify-center rounded-full bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-300/20 transition hover:bg-rose-500/15 disabled:opacity-60"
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

