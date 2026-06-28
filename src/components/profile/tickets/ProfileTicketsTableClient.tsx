"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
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


export function ProfileTicketsTableClient() {
  const [items, setItems] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.MINE, { method: "GET", credentials: "same-origin" });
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
    const t = window.setTimeout(() => void refresh(), 0);
    return () => clearTimeout(t);
  }, []);

  const rows = useMemo(() => items, [items]);

  return (
    <div className="p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Tickets</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-white/55">
          Your support tickets submitted through Live Support.
        </p>
      </div>

      {error && <div className="mt-5"><AlertBanner type="error" message={error} /></div>}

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
              <p className="text-sm font-semibold text-white/90">My tickets</p>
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
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.015]">
                {["Ticket ID", "Product", "Price", "Remark", "Status", "Created At", "Chat"].map((h) => (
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
                <SkeletonTableRows columns={7} rows={4} />
              ) : rows.length === 0 ? (
                <tr>
                  <td className="px-5 py-2" colSpan={7}>
                    <EmptyState title="No tickets yet" description="Your support tickets will appear here." />
                  </td>
                </tr>
              ) : (
                rows.map((t) => {
                  const pill = statusPill(t.status);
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
                        <p className="font-medium text-white/90">{t.productName}</p>
                        <p className="mt-0.5 text-xs text-white/40">
                          {t.productId ?? "Deleted product"}
                        </p>
                      </td>
                      <td className="px-5 py-4 tabular-nums text-white/75">
                        {formatMoney(t.productPriceCents, t.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-[480px] truncate text-white/70" title={t.remark}>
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
                        <Link
                          href={`/profile/tickets/${encodeURIComponent(t.id)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-200 ring-1 ring-teal-400/20 transition-all duration-200 hover:bg-teal-500/20 hover:ring-teal-400/30 active:scale-[0.97]"
                        >
                          <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                          </svg>
                          Chat
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
