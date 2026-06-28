"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { SkeletonTableRows, EmptyState, AlertBanner } from "@/components/ui/Skeletons";
import { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES } from "@/lib/auditActions";
import { roleLabel } from "@/lib/rbacShared";
import type { AppRole } from "@/lib/permissions";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type ActorInfo = {
  id: string;
  email: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  role: string;
};

type AuditRow = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actorId: string | null;
  actorRole: string;
  actorEmail: string;
  targetUserId: string | null;
  metadata: unknown;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  actor: ActorInfo | null;
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(d);
}

function actionBadgeClass(action: string) {
  if (action.startsWith("AUTH_")) {
    return "bg-emerald-500/15 text-emerald-200 ring-emerald-400/25";
  }
  if (action.includes("DELETE")) {
    return "bg-rose-500/15 text-rose-200 ring-rose-400/25";
  }
  if (action.includes("CREATE")) {
    return "bg-emerald-500/15 text-emerald-200 ring-emerald-400/25";
  }
  if (
    action.includes("UPDATE") ||
    action.includes("CHANGE") ||
    action.includes("UPLOAD") ||
    action === "TICKET_REPLY" ||
    action.includes("READ") ||
    action === "PERMISSIONS_RESET"
  ) {
    return "bg-sky-500/15 text-sky-200 ring-sky-400/25";
  }
  return "bg-white/10 text-white/80 ring-white/15";
}

function entityHref(entityType: string, entityId: string | null): string | null {
  if (!entityId) return null;
  if (entityType === "TICKET") return `/settings/tickets/${encodeURIComponent(entityId)}`;
  if (entityType === "USER") return `/settings/users`;
  if (entityType === "PRODUCT") return `/settings/products`;
  if (entityType === "DOWNLOAD") return `/settings/downloads`;
  return null;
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

function IconChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function AuditLogsTable() {
  const [items, setItems] = useState<AuditRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [searchDraft, setSearchDraft] = useState("");
  const [searchApplied, setSearchApplied] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [actorIdFilter, setActorIdFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const limit = 50;

  const buildQuery = useCallback(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", String(limit));
    if (searchApplied.trim()) p.set("q", searchApplied.trim());
    if (actionFilter) p.set("action", actionFilter);
    if (entityTypeFilter) p.set("entityType", entityTypeFilter);
    if (actorIdFilter.trim()) p.set("actorId", actorIdFilter.trim());
    if (from) p.set("from", new Date(from + "T00:00:00.000Z").toISOString());
    if (to) p.set("to", new Date(to + "T23:59:59.999Z").toISOString());
    return p.toString();
  }, [page, searchApplied, actionFilter, entityTypeFilter, actorIdFilter, from, to]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQuery();
      const res = await fetch(`${API_ENDPOINTS.ADMIN.AUDIT_LOGS}?${qs}`, { credentials: "same-origin" });
      const data = (await res.json().catch(() => ({}))) as {
        items?: AuditRow[];
        total?: number;
        totalPages?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to load audit logs");
        setItems([]);
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
      setTotalPages(typeof data.totalPages === "number" ? data.totalPages : 1);
    } catch {
      setError("Failed to load audit logs");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => {
    void load();
  }, [load]);

  const applySearchAndFilters = () => {
    setSearchApplied(searchDraft.trim());
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [actionFilter, entityTypeFilter, actorIdFilter, from, to]);

  const roleBadgeClass = useMemo(
    () =>
      cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1",
        "bg-[#0e6b36]/15 text-emerald-100 ring-[#0e6b36]/35",
      ),
    [],
  );

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Audit logs</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-white/55">
          Immutable trail of sensitive actions. Visible to administrators only.
        </p>
      </div>

      {error ? (
        <div className="mt-5">
          <AlertBanner type="error" message={error} />
        </div>
      ) : null}

      <div
        className={cx(
          "mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5",
          settingsPanelSurfaceClass,
        )}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/55 xl:col-span-2">
            Search
            <input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applySearchAndFilters()}
              placeholder="Action, email, entity id…"
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/55">
            Action
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
            >
              <option value="">All</option>
              {AUDIT_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/55">
            Entity type
            <select
              value={entityTypeFilter}
              onChange={(e) => setEntityTypeFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
            >
              <option value="">All</option>
              {AUDIT_ENTITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-white/55">
            Actor user ID
            <input
              value={actorIdFilter}
              onChange={(e) => setActorIdFilter(e.target.value)}
              placeholder="cuid…"
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
            />
          </label>
          <div className="flex flex-col gap-1.5 text-xs font-medium text-white/55">
            <span>Date range</span>
            <div className="flex gap-2">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-2 py-2 text-sm text-white focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-2 py-2 text-sm text-white focus:border-[#0e6b36]/45 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applySearchAndFilters()}
            className="rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529]"
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchDraft("");
              setSearchApplied("");
              setActionFilter("");
              setEntityTypeFilter("");
              setActorIdFilter("");
              setFrom("");
              setTo("");
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-white/[0.08]"
          >
            Reset
          </button>
        </div>
      </div>

      <div className={cx("mt-6 overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] font-semibold uppercase tracking-wider text-white/45">
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Entity ID</th>
                <th className="px-5 py-3.5">IP</th>
                <th className="w-12 px-2 py-3.5" aria-label="Expand" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows columns={8} rows={6} />
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16">
                    <EmptyState title="No audit entries" description="Try adjusting filters or date range." />
                  </td>
                </tr>
              ) : (
                items.map((row) => {
                  const href = entityHref(row.entityType, row.entityId);
                  const open = expandedId === row.id;
                  const actor = row.actor;
                  return (
                    <Fragment key={row.id}>
                      <tr className="border-b border-white/[0.06] transition hover:bg-white/[0.02]">
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-white/70">{formatDateTime(row.createdAt)}</td>
                        <td className="px-5 py-4">
                          <span
                            className={cx(
                              "inline-flex max-w-[220px] truncate rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
                              actionBadgeClass(row.action),
                            )}
                            title={row.action}
                          >
                            {row.action}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            {actor?.avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element -- external avatar URLs
                              <img
                                src={actor.avatarUrl}
                                alt=""
                                className="size-8 shrink-0 rounded-full border border-white/10 object-cover"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/55">
                                <IconUserPlaceholder className="size-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-white/90">{actor?.username ?? "—"}</div>
                              <div className="truncate text-xs text-white/45">{actor?.email ?? row.actorEmail}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={roleBadgeClass}>{roleLabel(actor?.role as AppRole ?? (row.actorRole as AppRole))}</span>
                        </td>
                        <td className="px-5 py-4 text-white/75">{row.entityType}</td>
                        <td className="max-w-[180px] truncate px-5 py-4 font-mono text-xs text-white/65">
                          {href && row.entityId ? (
                            <Link href={href} className="text-[#c9a0ff] underline-offset-2 hover:underline">
                              {row.entityId}
                            </Link>
                          ) : (
                            row.entityId ?? "—"
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-white/50">{row.ipAddress ?? "—"}</td>
                        <td className="px-2 py-4">
                          <button
                            type="button"
                            onClick={() => setExpandedId(open ? null : row.id)}
                            className={cx(
                              "inline-flex size-9 items-center justify-center rounded-lg border border-white/10 text-white/65 transition hover:bg-white/10 hover:text-white",
                              open && "border-[#0e6b36]/40 bg-[#0e6b36]/10 text-white",
                            )}
                            aria-expanded={open}
                            aria-label={open ? "Collapse details" : "Expand details"}
                          >
                            <IconChevronDown className={cx("size-4 transition", open && "rotate-180")} />
                          </button>
                        </td>
                      </tr>
                      {open ? (
                        <tr className="border-b border-white/[0.06] bg-black/20">
                          <td colSpan={8} className="px-5 py-4">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Metadata</p>
                            <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-white/10 bg-black/40 p-4 text-xs leading-relaxed text-emerald-100/90">
                              {row.metadata == null
                                ? "—"
                                : JSON.stringify(row.metadata as object, null, 2)}
                            </pre>
                            {row.userAgent ? (
                              <p className="mt-3 text-[10px] text-white/35">
                                <span className="font-semibold text-white/50">User-Agent:</span> {row.userAgent}
                              </p>
                            ) : null}
                            {row.targetUserId ? (
                              <p className="mt-1 text-[10px] text-white/35">
                                <span className="font-semibold text-white/50">Target user:</span>{" "}
                                <Link href="/settings/users" className="text-[#c9a0ff] hover:underline">
                                  {row.targetUserId}
                                </Link>
                              </p>
                            ) : null}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && items.length > 0 ? (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row">
            <p className="text-xs text-white/45">
              Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-sm text-white/85 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-white/50">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-sm text-white/85 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
