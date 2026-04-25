"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CreateLicenseModal } from "@/components/settings/licenses/CreateLicenseModal";
import { LicenseIntegrationSnippet } from "@/components/settings/licenses/LicenseIntegrationSnippet";
import { type LicenseEntry, isLicenseExpired } from "@/lib/licensesStorage";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const surface =
  "rounded-xl border border-[#30363D] bg-[#161B22]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]";
const inputClass =
  "w-full rounded-lg border border-[#30363D] bg-[#0d1117] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/35 focus:border-[#38BDF8]/50 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20";

function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function IconBook(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5A2.5 2.5 0 016.5 17H20" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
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

function IconArrowUpTray(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0l4 4m-4-4L8 8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16" />
    </svg>
  );
}

function IconArrowDownTray(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v12m0 0l4-4m-4 4L8 12" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16" />
    </svg>
  );
}

function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function IconKeyLarge(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden {...props}>
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 2l-9.6 9.6m2.6 2.6L21 21" />
    </svg>
  );
}

export function LicensesDashboard() {
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [managerName, setManagerName] = useState("");
  const [rows, setRows] = useState<LicenseEntry[]>([]);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadRows = useCallback(async () => {
    try {
      const r = await fetch("/api/licenses", { credentials: "include" });
      if (!r.ok) return;
      const d = (await r.json()) as { licenses: LicenseEntry[] };
      setRows(d.licenses);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/auth/me", { credentials: "include" });
        const d = (await r.json()) as {
          user: { role?: string; username?: string; name?: string | null; email?: string } | null;
        };
        if (cancelled) return;
        setIsAdmin(d.user?.role === "ADMIN");
        const u = d.user;
        if (u) {
          setManagerName(
            u.name?.trim() || u.username || (u.email ? u.email.split("@")[0] : "") || "Admin",
          );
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
    if (typeof window === "undefined" || !isAdmin) return;
    void loadRows();
  }, [isAdmin, loadRows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const note = (r.note ?? "").toLowerCase();
      const em = (r.email ?? "").toLowerCase();
      const sub = r.subscription.toLowerCase();
      return (
        r.key.toLowerCase().includes(q) ||
        note.includes(q) ||
        em.includes(q) ||
        sub.includes(q)
      );
    });
  }, [rows, search]);

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "licenses.json";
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
        void (async () => {
          try {
            const data = JSON.parse(String(reader.result)) as unknown;
            if (!Array.isArray(data)) return;
            const parsed = data
              .map((item) => {
                if (typeof item !== "object" || item === null) return null;
                const o = item as Record<string, unknown>;
                const key = typeof o.key === "string" ? o.key.trim() : "";
                if (!key) return null;
                const unlimitedDevices = Boolean(o.unlimitedDevices);
                const deviceLimit =
                  typeof o.deviceLimit === "number"
                    ? o.deviceLimit
                    : unlimitedDevices
                      ? -1
                      : 1;
                return {
                  explicitKey: key,
                  email: typeof o.email === "string" ? o.email : null,
                  subscription: typeof o.subscription === "string" ? o.subscription : "Default",
                  deviceLimit,
                  unlimitedDevices,
                  expiryAmount: typeof o.expiryAmount === "number" ? o.expiryAmount : 1,
                  expiryUnit:
                    o.expiryUnit === "weeks" || o.expiryUnit === "months" ? o.expiryUnit : "days",
                  freezeExpiryUntilFirstActivation: Boolean(o.freezeExpiryUntilFirstActivation),
                  disableUserPanelAccess: Boolean(o.disableUserPanelAccess),
                  note: typeof o.note === "string" ? o.note : null,
                };
              })
              .filter((x): x is Exclude<typeof x, null> => x !== null);
            if (parsed.length === 0) return;
            let ok = 0;
            let skipped = 0;
            for (const row of parsed) {
              const res = await fetch("/api/licenses", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(row),
              });
              if (res.ok) ok += 1;
              else skipped += 1;
            }
            await loadRows();
            setActionMsg(
              `Imported ${ok} license${ok === 1 ? "" : "s"}.${skipped > 0 ? ` ${skipped} skipped (duplicates or errors).` : ""}`,
            );
            window.setTimeout(() => setActionMsg(null), 5000);
          } catch {
            /* ignore */
          }
        })();
      };
      reader.readAsText(file);
    };
    input.click();
  }, [loadRows]);

  const handleDeleteExpired = useCallback(() => {
    void (async () => {
      const now = Date.now();
      const expired = rows.filter((r) => isLicenseExpired(r, now));
      if (expired.length === 0) {
        setActionMsg("No expired licenses to remove.");
        window.setTimeout(() => setActionMsg(null), 4500);
        return;
      }
      for (const r of expired) {
        await fetch(`/api/licenses/${r.id}`, { method: "DELETE", credentials: "include" });
      }
      await loadRows();
      setActionMsg(`Removed ${expired.length} expired license${expired.length === 1 ? "" : "s"}.`);
      window.setTimeout(() => setActionMsg(null), 4500);
    })();
  }, [rows, loadRows]);

  const runVerify = useCallback(async (id: string) => {
    try {
      const r = await fetch(`/api/licenses/${id}/verify-test`, {
        method: "POST",
        credentials: "include",
      });
      const d = (await r.json()) as {
        ok?: boolean;
        message?: string;
        license?: LicenseEntry;
      };
      if (r.ok && d.license) {
        setRows((prev) => prev.map((x) => (x.id === id ? d.license! : x)));
      }
      setActionMsg(d.ok ? "License verified." : (d.message ?? "Verification failed."));
      window.setTimeout(() => setActionMsg(null), 4000);
    } catch {
      setActionMsg("Could not verify the license.");
      window.setTimeout(() => setActionMsg(null), 4000);
    }
  }, []);

  const removeOne = useCallback(
    (id: string) => {
      void (async () => {
        await fetch(`/api/licenses/${id}`, { method: "DELETE", credentials: "include" });
        await loadRows();
      })();
    },
    [loadRows],
  );

  const setDefault = useCallback(
    (id: string) => {
      void (async () => {
        await fetch(`/api/licenses/${id}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDefault: true }),
        });
        await loadRows();
      })();
    },
    [loadRows],
  );

  if (!ready) {
    return (
      <div className="min-h-[50vh] px-4 pt-8 sm:px-6">
        <p className="text-sm text-white/55">Loading…</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Licenses</h1>
        <p className="mt-3 text-sm text-white/65">You need administrator access to manage licenses.</p>
        <Link
          href="/settings/profile"
          className="mt-6 inline-flex rounded-xl border border-[#30363D] bg-[#161B22] px-4 py-2.5 text-sm font-medium text-white/90 hover:bg-[#21262d]"
        >
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#0A0E17] px-4 pb-24 pt-8 sm:px-6 sm:pt-10">
      <div className="mx-auto w-full max-w-[120rem]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Licenses</h1>
              <span className="rounded-md bg-[#22C55E]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#22C55E] ring-1 ring-[#22C55E]/35">
                New
              </span>
            </div>
            <p className="mt-1 text-sm text-white/55">
              Managing licenses for <span className="font-medium text-[#38BDF8]/90">{managerName}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#30363D]/80 bg-[#161B22]/80 px-4 py-2.5 text-sm text-white/55">
              <IconBook className="size-4 text-white/45" />
              Keys are stored in your database
            </span>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-sm font-semibold text-[#0a0e17] shadow-[0_0_28px_-6px_rgba(56,189,248,0.55)] transition hover:bg-[#7dd3fc]"
            >
              <IconPlus className="size-4" />
              Add License
            </button>
          </div>
        </div>

        <div className={cx("mt-8 overflow-hidden", surface)}>
          <div className="border-b border-[#30363D] p-4 sm:p-5">
            <label className="relative block">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#38BDF8]/40">
                <IconSearch className="size-4" />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by license key or note..."
                className={inputClass}
                autoComplete="off"
              />
            </label>
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 rounded-lg border border-[#30363D] bg-[#161B22] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-[#21262d]"
              >
                <IconArrowUpTray className="size-4" />
                Export
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="inline-flex items-center gap-2 rounded-lg border border-[#30363D] bg-[#161B22] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-[#21262d]"
              >
                <IconArrowDownTray className="size-4" />
                Import
              </button>
              <button
                type="button"
                onClick={handleDeleteExpired}
                className="inline-flex items-center gap-2 rounded-lg border border-[#7f1d1d]/55 bg-[#7f1d1d]/15 px-4 py-2 text-sm font-medium text-rose-200/95 transition hover:bg-[#7f1d1d]/25"
              >
                <IconTrash className="size-4" />
                Delete Expired
              </button>
            </div>
            {actionMsg ? (
              <p className="mt-3 text-right text-sm text-white/65" role="status">
                {actionMsg}
              </p>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 px-6 py-16 text-center">
              <IconKeyLarge className="size-20 text-[#38BDF8]/35" />
              <p className="text-sm font-medium text-white/45">No licenses found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1180px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#30363D] bg-[#0d1117]/80">
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Key
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Origin
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Email
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Subscription
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Devices
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Expiry
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Panel
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Note
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Verify test
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Default
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-white/45">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const exp = r.expiresAt ? new Date(r.expiresAt) : null;
                    const expValid = exp && !Number.isNaN(exp.getTime());
                    const expiryLabel =
                      r.freezeExpiryUntilFirstActivation && !r.expiresAt
                        ? "After first activation"
                        : expValid
                          ? exp.toLocaleString()
                          : "—";
                    return (
                      <tr key={r.id} className="border-b border-[#30363D]/60 last:border-0 hover:bg-white/[0.02]">
                        <td
                          className="max-w-[min(360px,40vw)] break-all px-3 py-3 font-mono text-[11px] text-white/90"
                          title={r.key}
                        >
                          {r.key}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[11px] text-white/50">
                          {r.keySource === "sdk"
                            ? "SDK"
                            : r.keySource === "local"
                              ? "Generated"
                              : r.keySource === "explicit"
                                ? "Paste"
                                : "—"}
                        </td>
                        <td className="max-w-[120px] truncate px-3 py-3 text-white/60" title={r.email ?? undefined}>
                          {r.email ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-white/80">{r.subscription}</td>
                        <td className="whitespace-nowrap px-3 py-3 tabular-nums text-white/80">
                          {r.unlimitedDevices || r.deviceLimit === -1 ? "∞" : r.deviceLimit}
                        </td>
                        <td className="max-w-[160px] whitespace-normal px-3 py-3 text-xs text-white/65">{expiryLabel}</td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {r.disableUserPanelAccess ? (
                            <span className="text-amber-200/90">Off</span>
                          ) : (
                            <span className="text-emerald-300/90">On</span>
                          )}
                        </td>
                        <td className="max-w-[120px] truncate px-3 py-3 text-white/55" title={r.note ?? undefined}>
                          {r.note ?? "—"}
                        </td>
                        <td className="max-w-[200px] px-3 py-3">
                          {r.lastVerify ? (
                            <span
                              className={cx(
                                "text-xs leading-snug",
                                r.lastVerify.ok ? "text-emerald-400/95" : "text-rose-300/90",
                              )}
                              title={r.lastVerify.message}
                            >
                              {r.lastVerify.ok ? "OK" : "Fail"}: {r.lastVerify.message}
                            </span>
                          ) : (
                            <span className="text-xs text-white/35">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {r.isDefault ? (
                            <span className="inline-flex rounded-full bg-[#38BDF8]/15 px-2 py-0.5 text-[11px] font-medium text-[#38BDF8] ring-1 ring-[#38BDF8]/30">
                              Default
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDefault(r.id)}
                              className="text-[11px] font-medium text-[#38BDF8]/85 hover:underline"
                            >
                              Set default
                            </button>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void runVerify(r.id)}
                            className="mr-2 inline-flex rounded-lg border border-[#30363D] px-2 py-1 text-[11px] font-medium text-[#38BDF8]/90 hover:bg-[#161B22]"
                          >
                            Test
                          </button>
                          <button
                            type="button"
                            onClick={() => removeOne(r.id)}
                            className="inline-flex rounded-lg p-1.5 text-rose-300/90 transition hover:bg-[#7f1d1d]/20"
                            aria-label="Delete license"
                          >
                            <IconTrash className="size-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <LicenseIntegrationSnippet />
      </div>

      <CreateLicenseModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={() => void loadRows()} />
    </div>
  );
}
