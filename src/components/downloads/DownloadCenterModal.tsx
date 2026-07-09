"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  downloadItemAllowsVersion,
  downloadItemIconSrc,
  isPrimeStormPackageKey,
} from "@/lib/downloadItemKeys";
import { parseApiResponse } from "@/lib/parseApiResponse";
import { AUTH_CHANGED_EVENT, requestLogin } from "@/components/auth/authEvents";

type DownloadItem = {
  id: string;
  key: string;
  title: string;
  description: string;
  type: "EXTERNAL_LINK" | "INTERNAL_FILE";
  url: string | null;
  fileName: string | null;
  fileSize: number | null;
  fileType: string | null;
  icon: string | null;
  version: string | null;
  lastUpdated: string | null;
  sortOrder?: number;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function formatBytes(bytes: number | null) {
  if (!bytes || bytes <= 0) return null;
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function IconX(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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

function IconLock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 11V9a4 4 0 00-8 0v2m0 0h8m-8 0a2 2 0 00-2 2v7a2 2 0 002 2h8a2 2 0 002-2v-7a2 2 0 00-2-2m-6 5v2"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 11h2a2 2 0 012 2v7a2 2 0 01-2 2h-2" />
    </svg>
  );
}

function IconArrowUpRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 7h7v7" />
    </svg>
  );
}

function badgeLabel(type: DownloadItem["type"]) {
  return type === "EXTERNAL_LINK" ? "External Link" : "Direct File";
}

function IconFallback(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" />
    </svg>
  );
}

function TitleIcon({ itemKey, title }: { itemKey: string; title: string }) {
  const [failed, setFailed] = useState(false);
  const src = downloadItemIconSrc(itemKey);

  return (
    <span
      className={cx(
        "inline-flex size-9 items-center justify-center rounded-2xl border border-white/10",
        "bg-white/5 shadow-[0_0_24px_-12px_rgba(14,107,54,0.55)]",
        "ring-1 ring-white/5",
      )}
      aria-hidden
      title={title}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          className="size-7 object-contain"
          onError={() => setFailed(true)}
          draggable={false}
        />
      ) : (
        <IconFallback className="size-4 text-white/75" />
      )}
    </span>
  );
}

export function DownloadCenterModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [authChecking, setAuthChecking] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(API_ENDPOINTS.ADMIN.DOWNLOADS, { credentials: "same-origin" });
      const parsed = await parseApiResponse<{ items?: DownloadItem[] }>(r);
      if (!parsed.ok) throw new Error(parsed.message);
      setItems(parsed.data?.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load downloads");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const checkAuth = useCallback(async () => {
    if (!open) return;
    setAuthChecking(true);
    try {
      const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" });
      const d = (await r.json()) as { user: unknown | null };
      const isAuthed = Boolean(d.user);
      setAuthorized(isAuthed);
      if (isAuthed) {
        await load();
      } else {
        setItems([]);
        setError(null);
      }
    } catch {
      setAuthorized(false);
      setItems([]);
      setError(null);
    } finally {
      setAuthChecking(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    void checkAuth();
  }, [open, checkAuth]);

  useEffect(() => {
    if (!open) return;
    const onAuthChanged = () => void checkAuth();
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
  }, [open, checkAuth]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, onClose]);

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
      ),
    [items],
  );

  const { prerequisiteItems, primeStormItems } = useMemo(() => {
    const primeStormItems = sorted.filter((it) => isPrimeStormPackageKey(it.key));
    const prerequisiteItems = sorted.filter((it) => !isPrimeStormPackageKey(it.key));
    return { prerequisiteItems, primeStormItems };
  }, [sorted]);

  const renderDownloadRow = (it: DownloadItem) => {
    const available = Boolean(it.url);
    const typeBadge = badgeLabel(it.type);
    const size = formatBytes(it.fileSize);
    const updated = it.lastUpdated ? new Date(it.lastUpdated).toLocaleDateString() : null;
    const versionAllowed = downloadItemAllowsVersion(it.key);

    const onClickDownload = async () => {
      if (!available) return;
      try {
        await fetch(API_ENDPOINTS.DOWNLOADS.TRACK(encodeURIComponent(it.id)), { method: "POST" });
      } catch {
        // ignore tracking failure
      }
      window.open(it.url!, "_blank", "noopener,noreferrer");
    };

    return (
      <div
        key={it.id}
        className={cx(
          "group rounded-2xl border border-white/10 bg-white/[0.04] p-4",
          "shadow-[0_20px_60px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/5",
          "transition hover:border-white/15 hover:bg-white/[0.06]",
          isPrimeStormPackageKey(it.key) && "border-[#0e6b36]/25 ring-[#0e6b36]/15",
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <TitleIcon itemKey={it.key} title={it.title} />
              <p className="text-sm font-semibold text-white">{it.title}</p>
              <span className="rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] font-semibold text-white/70">
                {typeBadge}
              </span>
              {versionAllowed && it.version ? (
                <span className="rounded-full bg-[#0e6b36]/15 px-2 py-0.5 text-[11px] font-semibold text-[#9dd9b8]">
                  v{it.version}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-white/55">{it.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-white/45">
              {updated ? <span>Updated {updated}</span> : null}
              {it.fileName ? <span className="truncate">File: {it.fileName}</span> : null}
              {size ? <span>Size: {size}</span> : null}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void onClickDownload()}
            disabled={!available}
            className={cx(
              "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              available
                ? "bg-[#0e6b36] text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.65)] hover:bg-[#14b34d]"
                : "cursor-not-allowed border border-white/10 bg-white/5 text-white/35",
            )}
          >
            {available ? (
              it.type === "EXTERNAL_LINK" ? (
                <>
                  <IconArrowUpRight className="size-4" />
                  Open link
                </>
              ) : (
                <>
                  <IconDownload className="size-4" />
                  Download
                </>
              )
            ) : (
              <>
                <IconLock className="size-4" />
                Not available
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-3 py-10 sm:px-6 sm:py-14">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />

      <div
        ref={wrapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-center-title"
        className={cx(
          "download-center-in relative flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10",
          "mt-6 max-h-[min(calc(100vh-5rem),720px)] sm:mt-8",
          "bg-[#070c15]/95 shadow-[0_30px_80px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/5 backdrop-blur-xl",
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p id="download-center-title" className="text-lg font-semibold text-white">
              Download Center
            </p>
            <p className="mt-0.5 text-sm text-white/55">Download all required files before using Prime Storm.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <IconX className="size-5" />
          </button>
        </div>

        <div className="shrink-0 px-5 pt-4">
          <div className="rounded-2xl border border-[#0e6b36]/20 bg-[#0e6b36]/10 px-4 py-3 text-sm text-[#d4f5e0]">
            Install drivers and requirements before launching the panel.
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}
        </div>

        <div className="modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2">
          {authorized === false ? (
            <div className="mt-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-10 text-center">
              <p className="text-sm font-medium text-white/80">Sign in required</p>
              <p className="mt-1 text-xs text-white/50">Please sign in to view and download files.</p>
              <button
                type="button"
                onClick={() => requestLogin()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0e6b36] px-5 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.65)] transition hover:bg-[#14b34d]"
              >
                Sign in
              </button>
            </div>
          ) : authChecking || loading ? (
            <div className="mt-2 grid gap-4 pb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="mt-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-10 text-center">
              <p className="text-sm font-medium text-white/80">No downloads available</p>
              <p className="mt-1 text-xs text-white/50">Please check back later.</p>
            </div>
          ) : (
            <div className="mt-2 grid gap-4 pb-4">
              {prerequisiteItems.map(renderDownloadRow)}
              {primeStormItems.length > 0 ? (
                <div className="grid gap-4">
                  <div className="border-t border-white/10 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9dd9b8]">Prime Storm</p>
                    <p className="mt-1 text-xs text-white/50">
                      Panel and Bypass UID — upload both files from Settings → Downloads.
                    </p>
                  </div>
                  {primeStormItems.map(renderDownloadRow)}
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-white/10 px-5 py-4 text-xs text-white/45">
          Need help? Visit{" "}
          <Link href="/support" className="text-white/70 underline-offset-4 hover:underline">
            Support
          </Link>
          .
        </div>
      </div>
    </div>
  );
}

