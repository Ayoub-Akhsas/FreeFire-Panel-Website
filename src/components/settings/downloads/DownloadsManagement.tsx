"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  downloadItemAllowsVersion,
  downloadItemIconSrc,
  isPrimeStormPackageKey,
} from "@/lib/downloadItemKeys";
import { DOWNLOAD_UPLOAD_MAX_BYTES } from "@/lib/downloadUploadLimits";
import { parseApiResponse } from "@/lib/parseApiResponse";
import { FileUploader } from "@/components/ui/FileUploader";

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
  isActive: boolean;
  sortOrder: number;
  downloadCount: number;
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

function formatUpdated(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

function IconFallback(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" />
    </svg>
  );
}

function ItemTitleIcon({ itemKey, title }: { itemKey: string; title: string }) {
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

export function DownloadsManagement() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [items, setItems] = useState<DownloadItem[]>([]);

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
      ),
    [items],
  );

  const { prerequisiteItems, primeStormItems } = useMemo(
    () => ({
      prerequisiteItems: sorted.filter((it) => !isPrimeStormPackageKey(it.key)),
      primeStormItems: sorted.filter((it) => isPrimeStormPackageKey(it.key)),
    }),
    [sorted],
  );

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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateLocal = (id: string, patch: Partial<DownloadItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const saveItem = async (id: string) => {
    setSavingId(id);
    setError(null);
    setSuccess(null);
    try {
      const it = items.find((x) => x.id === id);
      if (!it) return;
      const body = {
        title: it.title,
        description: it.description,
        version: downloadItemAllowsVersion(it.key) ? it.version : undefined,
        icon: it.icon,
        isActive: it.isActive,
        sortOrder: it.sortOrder,
        url: it.type === "EXTERNAL_LINK" ? it.url : undefined,
      };
      const r = await fetch(API_ENDPOINTS.ADMIN.DOWNLOAD_DETAIL(id), {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const parsed = await parseApiResponse<{ item?: DownloadItem }>(r);
      if (!parsed.ok) throw new Error(parsed.message);
      if (parsed.data?.item) updateLocal(id, parsed.data.item);
      setSuccess("Saved.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSavingId(null);
    }
  };

  const handleUploadSuccess = async (id: string, result: { url: string; fileName: string; fileSize: number; contentType: string }) => {
    setError(null);
    setSuccess(null);
    try {
      const r = await fetch(API_ENDPOINTS.ADMIN.DOWNLOAD_UPLOAD(id), {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url: result.url,
          fileName: result.fileName,
          fileSize: result.fileSize,
          fileType: result.contentType,
        }),
      });
      const parsed = await parseApiResponse<{ item?: Partial<DownloadItem> }>(r);
      if (!parsed.ok) throw new Error(parsed.message);
      if (parsed.data?.item) updateLocal(id, parsed.data.item);
      setSuccess("File uploaded.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  };

  const handleDeleteFile = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this file? This action cannot be undone.")) return;
    setDeletingId(id);
    setError(null);
    setSuccess(null);
    try {
      const r = await fetch(API_ENDPOINTS.ADMIN.DOWNLOAD_DELETE(id), {
        method: "DELETE",
        credentials: "same-origin",
      });
      const parsed = await parseApiResponse<{ item?: Partial<DownloadItem> }>(r);
      if (!parsed.ok) throw new Error(parsed.message);
      if (parsed.data?.item) updateLocal(id, parsed.data.item);
      setSuccess("File deleted.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="mx-auto w-full max-w-5xl">
          <div className="h-7 w-56 animate-pulse rounded bg-white/10" />
          <div className="mt-6 grid gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-white">Download Center</h1>
          <p className="text-sm text-white/55">
            Manage links and the internal panel file. External links open in a new tab for users.
          </p>
        </div>

        {error ? (
          <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            {success}
          </div>
        ) : null}

        {sorted.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-5 py-10 text-center">
            <p className="text-sm font-medium text-white/80">No download items found.</p>
            <p className="mt-1 text-xs text-white/50">Run `prisma db seed` to create defaults.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {(() => {
              const renderEditor = (it: DownloadItem) => {
              const badge = it.type === "EXTERNAL_LINK" ? "External Link" : "Direct File";
              const fileSize = formatBytes(it.fileSize);
              const disabled = it.type === "EXTERNAL_LINK" ? !it.url : !it.url;
              const versionAllowed = downloadItemAllowsVersion(it.key);

              return (
                <div
                  key={it.id}
                  className={cx(
                    "rounded-2xl border border-white/10 bg-[#0a0f18]/70 p-4 shadow-[0_20px_60px_-16px_rgba(0,0,0,0.75)]",
                    "ring-1 ring-white/5 backdrop-blur-xl",
                    isPrimeStormPackageKey(it.key) && "border-[#0e6b36]/30 ring-[#0e6b36]/20",
                  )}
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <ItemTitleIcon itemKey={it.key} title={it.title} />
                        <p className="text-sm font-semibold text-white">{it.title}</p>
                        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/70">
                          {badge}
                        </span>
                        <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-semibold", it.isActive ? "bg-[#0e6b36]/15 text-[#9dd9b8]" : "bg-white/5 text-white/50")}>
                          {it.isActive ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/55">{it.key}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {it.url ? (
                        <a
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                          href={it.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => void saveItem(it.id)}
                        disabled={savingId === it.id}
                        className="rounded-xl bg-[#0e6b36] px-3 py-2 text-xs font-semibold text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.55)] transition hover:bg-[#14b34d] disabled:opacity-60"
                      >
                        {savingId === it.id ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium text-white/60">Title</span>
                      <input
                        value={it.title}
                        onChange={(e) => updateLocal(it.id, { title: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
                      />
                    </label>
                    {versionAllowed ? (
                      <label className="block">
                        <span className="text-xs font-medium text-white/60">Version</span>
                        <input
                          value={it.version ?? ""}
                          onChange={(e) => updateLocal(it.id, { version: e.target.value || null })}
                          placeholder={it.key === "bluestacks-522" ? "e.g. 5.22" : "e.g. 1.0.0"}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
                        />
                      </label>
                    ) : (
                      <div className="hidden md:block" />
                    )}
                    <label className="block md:col-span-2">
                      <span className="text-xs font-medium text-white/60">Description</span>
                      <textarea
                        value={it.description}
                        onChange={(e) => updateLocal(it.id, { description: e.target.value })}
                        rows={3}
                        className="mt-1 w-full resize-none rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
                      />
                    </label>

                    {it.type === "EXTERNAL_LINK" ? (
                      <label className="block md:col-span-2">
                        <span className="text-xs font-medium text-white/60">External URL</span>
                        <input
                          value={it.url ?? ""}
                          onChange={(e) => updateLocal(it.id, { url: e.target.value || null })}
                          placeholder="https://..."
                          className="mt-1 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
                        />
                      </label>
                    ) : (
                      <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white">Internal file</p>
                            <p className="mt-0.5 text-xs text-white/55">
                              {it.fileName ? (
                                <>
                                  <span className="text-white/75">{it.fileName}</span>
                                  {fileSize ? <span className="text-white/45"> · {fileSize}</span> : null}
                                  {it.fileType ? <span className="text-white/45"> · {it.fileType}</span> : null}
                                </>
                              ) : (
                                "No file uploaded yet."
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <FileUploader
                              variant="button"
                              buttonLabel={it.fileName ? "Replace file" : "Upload file"}
                              accept=".zip,.rar,.7z,.exe,.msi,.dll,.pdf,.txt"
                              maxSizeBytes={DOWNLOAD_UPLOAD_MAX_BYTES}
                              uploadPathname={`downloads/${it.key}/`}
                              handleUploadUrl="/api/upload"
                              onUploadSuccess={(result) => {
                                void handleUploadSuccess(it.id, result);
                              }}
                              onUploadError={(msg) => setError(msg)}
                            />
                            {it.fileName ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteFile(it.id)}
                                disabled={deletingId === it.id}
                                className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 hover:text-red-100 disabled:opacity-60"
                              >
                                {deletingId === it.id ? "Removing…" : "Remove"}
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                      <p className="text-xs font-medium text-white/60">Last updated</p>
                      <p className="mt-0.5 text-sm text-white/80">{formatUpdated(it.lastUpdated)}</p>
                      <p className="mt-0.5 text-[11px] text-white/45">Auto-updated on save and upload.</p>
                    </div>
                    <label className="block">
                      <span className="text-xs font-medium text-white/60">Sort order</span>
                      <input
                        type="number"
                        value={it.sortOrder}
                        onChange={(e) => updateLocal(it.id, { sortOrder: Number(e.target.value) || 0 })}
                        className="mt-1 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/25"
                      />
                    </label>

                    <div className="flex items-center justify-between gap-3 md:col-span-2">
                      <label className="inline-flex items-center gap-2 text-xs text-white/70">
                        <input
                          type="checkbox"
                          checked={it.isActive}
                          onChange={(e) => updateLocal(it.id, { isActive: e.target.checked })}
                          className="size-4 rounded border-white/20 bg-black/40"
                        />
                        Active (visible to users)
                      </label>
                      <p className="text-xs text-white/45">Downloads: {it.downloadCount}</p>
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        disabled={disabled}
                        className={cx(
                          "w-full rounded-xl px-3 py-2 text-xs font-semibold transition",
                          disabled
                            ? "cursor-not-allowed border border-white/10 bg-white/5 text-white/30"
                            : "border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white",
                        )}
                        onClick={() => {
                          if (it.url) window.open(it.url, "_blank", "noopener,noreferrer");
                        }}
                      >
                        {disabled ? "Not available" : "Test open/download"}
                      </button>
                    </div>
                  </div>
                </div>
              );
              };

              return (
                <>
                  {prerequisiteItems.map(renderEditor)}
                  {primeStormItems.length > 0 ? (
                    <div className="grid gap-4 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-sm font-semibold text-white">Prime Storm downloads</p>
                        <p className="mt-0.5 text-xs text-white/50">
                          Prime Storm Panel and Bypass UID — upload each file below (Direct File).
                        </p>
                      </div>
                      {primeStormItems.map(renderEditor)}
                    </div>
                  ) : null}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}

