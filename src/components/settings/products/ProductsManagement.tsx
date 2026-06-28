"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";
import { SkeletonTableRows, EmptyState } from "@/components/ui/Skeletons";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";

type ProductRow = {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  rating: number;
  imageUrl: string | null;
  active: boolean;
  stockQty: number;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
  createdAt: string;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30";

function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
    </svg>
  );
}

function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  );
}

function IconPencil(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
      />
    </svg>
  );
}

function centsFromInput(v: string): number {
  const n = Number(String(v).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

function priceInputFromCents(cents: number): string {
  return (cents / 100).toFixed(2);
}

function ProductModal({
  open,
  mode,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "create" | "edit";
  initial?: ProductRow | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [mounted, setMounted] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0.00");
  const [currency, setCurrency] = useState("USD");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [active, setActive] = useState(true);
  const [stockQty, setStockQty] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTitle(initial?.title ?? "");
    setDescription(initial?.description ?? "");
    setPrice(priceInputFromCents(initial?.priceCents ?? 0));
    setCurrency(initial?.currency ?? "USD");
    setImageUrl(initial?.imageUrl ?? null);
    setActive(initial?.active ?? true);
    setStockQty(initial?.stockQty ?? 0);
  }, [open, initial]);

  // Prevent background page scroll while modal is open.
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [open]);

  const doUpload = useCallback(async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch(API_ENDPOINTS.UPLOADS.PRODUCT_IMAGE, {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const d = (await r.json().catch(() => ({}))) as { url?: string; error?: string; details?: string };
      if (!r.ok || !d.url) {
        const msg = d.details ? `${d.error ?? "Upload failed"}: ${d.details}` : (d.error ?? "Upload failed");
        throw new Error(msg);
      }
      setImageUrl(d.url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() ? description.trim() : mode === "create" ? undefined : null,
        priceCents: centsFromInput(price),
        currency: currency.trim() || "USD",
        imageUrl: mode === "create" ? (imageUrl ?? undefined) : imageUrl,
        active,
        stockQty,
      };
      if (!payload.title) throw new Error("Title is required");

      const r =
        mode === "create"
          ? await fetch(API_ENDPOINTS.PRODUCTS.BASE, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            })
          : await fetch(API_ENDPOINTS.PRODUCTS.DETAIL(initial!.id), {
              method: "PATCH",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(d.error ?? "Could not save product");
      await Promise.resolve(onSaved());
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }, [active, currency, description, imageUrl, initial?.id, mode, onClose, onSaved, price, stockQty, title]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] overflow-x-hidden"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      {/* Backdrop-filter + overflow can cause visual artifacts in some browsers.
          Keep the backdrop as a separate fixed layer and scroll the content above it. */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onMouseDown={() => !saving && onClose()} />
      <div className="relative flex min-h-dvh w-dvw items-center justify-center overflow-y-auto p-6 sm:p-8">
        <div
          role="dialog"
          aria-modal
          className="my-2 flex w-full max-w-[860px] min-w-0 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0b0f1b] shadow-2xl box-border"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="border-b border-white/10 p-7 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-white">{mode === "create" ? "Create product" : "Edit product"}</h2>
              <p className="mt-1 text-xs text-white/55">Saved products show up on the public Products page.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg p-1 text-white/50 hover:bg-white/10 disabled:opacity-40"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          </div>

          <div className="modal-scroll max-h-[calc(100vh-180px)] overflow-y-auto overflow-x-hidden overscroll-contain p-7 sm:p-8 box-border">
          <div className="flex min-w-0 flex-col gap-5 overflow-x-hidden">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-white/45">Title</span>
              <input className={cx(inputClass, "w-full box-border")} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-white/45">
                Description
              </span>
              <textarea
                className={cx(inputClass, "min-h-[88px] w-full box-border")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
              <label className="block min-w-0 flex-1">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-white/45">Price</span>
                <input className={cx(inputClass, "w-full box-border")} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
              </label>
              <label className="block min-w-0 flex-1">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-white/45">
                  Currency
                </span>
                <input className={cx(inputClass, "w-full box-border")} value={currency} onChange={(e) => setCurrency(e.target.value)} />
              </label>
            </div>

            <label className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/25 px-4 py-4 box-border">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">Active</p>
                <p className="mt-1 text-xs text-white/55">
                  Active products are visible to customers. Inactive products are hidden.
                </p>
              </div>
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                disabled={saving}
                className="size-5 accent-[#0e6b36]"
                aria-label="Active product"
              />
            </label>

            <div className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-4 box-border">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">Stock quantity</p>
              <p className="mt-1 text-xs text-white/55">Set to 0 to mark the product as out of stock.</p>
              <div className="mt-3">
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={Number.isFinite(stockQty) ? String(stockQty) : "0"}
                  onChange={(e) => setStockQty(Math.max(0, Math.floor(Number(e.target.value || "0"))))}
                  disabled={saving}
                  className={cx(inputClass, "w-full box-border tabular-nums")}
                  aria-label="Stock quantity"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/60">
                <span
                  className={cx(
                    "inline-flex items-center gap-2 rounded-full px-3 py-1 ring-1",
                    stockQty > 0
                      ? "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25"
                      : "bg-rose-500/10 text-rose-200 ring-rose-300/25",
                  )}
                >
                  <span
                    className={cx(
                      "inline-block size-1.5 rounded-full",
                      stockQty > 0 ? "bg-emerald-300" : "bg-rose-300",
                    )}
                  />
                  {stockQty > 0 ? "In stock" : "Out of stock"}
                </span>
                <span className="tabular-nums">Qty: {stockQty}</span>
              </div>
            </div>

            <div className={cx("w-full rounded-xl border border-white/10 bg-black/25 p-4 box-border", uploading && "opacity-80")}>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">Image</p>
              <p className="mt-1 text-xs text-white/55 break-words">
                Upload an image (stored in Vercel Blob).
              </p>
              <div className="mt-3">
                <label className="inline-flex w-full cursor-pointer justify-center rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10">
                  {uploading ? "Uploading…" : "Upload image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void doUpload(f);
                      e.currentTarget.value = "";
                    }}
                    disabled={uploading || saving}
                  />
                </label>
              </div>

              {imageUrl ? (
                <div className="mt-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative h-16 w-full overflow-hidden rounded-lg ring-1 ring-white/10 sm:h-14 sm:w-24">
                    <Image src={imageUrl} alt="Product image" fill className="object-cover" sizes="96px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-white/70">{imageUrl}</p>
                    <button
                      type="button"
                      onClick={() => setImageUrl(null)}
                      className="mt-1 text-xs font-medium text-rose-200/90 hover:underline"
                      disabled={saving}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving || uploading}
                className="rounded-xl bg-[#0e6b36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0e6b36]/20 hover:bg-[#0a5529] disabled:opacity-55"
              >
                {saving ? "Saving…" : mode === "create" ? <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>Create</> : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>Save</>}
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ProductsManagement() {
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<AppRole>("CLIENT");
  const [permissions, setPermissions] = useState<AppPermission[] | undefined>(undefined);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [search, setSearch] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editRow, setEditRow] = useState<ProductRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<ProductRow | null>(null);

  const canView = permissionAllowed(role, permissions, "products.view");
  const canCreate = permissionAllowed(role, permissions, "products.create");
  const canUpdate = permissionAllowed(role, permissions, "products.update");
  const canDelete = permissionAllowed(role, permissions, "products.delete");

  const load = useCallback(async () => {
    const r = await fetch(API_ENDPOINTS.PRODUCTS.BASE, { credentials: "include" });
    const d = (await r.json().catch(() => ({}))) as { items?: ProductRow[] };
    setRows(Array.isArray(d.items) ? d.items : []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "include" });
        const d = (await r.json()) as {
          user: { role?: AppRole; permissions?: AppPermission[] } | null;
        };
        if (cancelled) return;
        const nextRole = d.user?.role ?? "CLIENT";
        setRole(nextRole);
        setPermissions(Array.isArray(d.user?.permissions) ? d.user.permissions : undefined);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!canView) return;
    void load();
  }, [canView, load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((p) => {
      const t = p.title.toLowerCase();
      const d = (p.description ?? "").toLowerCase();
      return t.includes(q) || d.includes(q) || p.currency.toLowerCase().includes(q);
    });
  }, [rows, search]);

  const removeOne = useCallback(
    async (id: string) => {
      try {
        const r = await fetch(API_ENDPOINTS.PRODUCTS.DETAIL(id), {
          method: "DELETE",
          credentials: "include",
        });
        if (!r.ok) throw new Error("Delete failed");
        await load();
        setActionMsg("Product deleted.");
        window.setTimeout(() => setActionMsg(null), 3500);
      } catch {
        setActionMsg("Could not delete product.");
        window.setTimeout(() => setActionMsg(null), 3500);
      }
    },
    [load],
  );

  const toggleActive = useCallback(
    async (row: ProductRow) => {
      try {
        const r = await fetch(API_ENDPOINTS.PRODUCTS.DETAIL(row.id), {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: !row.active }),
        });
        if (!r.ok) throw new Error("Update failed");
        await load();
        setActionMsg(!row.active ? "Product activated." : "Product hidden.");
        window.setTimeout(() => setActionMsg(null), 3500);
      } catch {
        setActionMsg("Could not update product status.");
        window.setTimeout(() => setActionMsg(null), 3500);
      }
    },
    [load],
  );

  if (!ready) {
    return (
      <div className="relative mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <div className="space-y-2 mb-8">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
          <div className="border-b border-white/[0.07] p-4">
            <div className="h-10 w-full animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
          <table className="w-full"><tbody><SkeletonTableRows columns={7} rows={4} /></tbody></table>
        </div>
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="relative mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <p className="mt-3 text-sm text-white/65">You do not have permission to view products.</p>
        <Link
          href="/settings/profile"
          className="mt-6 inline-flex rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10"
        >
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-full overflow-x-hidden text-white">
      <div className="relative mx-auto w-full max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
            <p className="mt-2 text-sm text-white/65">Create and manage products shown on the public products page.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
            >
              <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              View public page
            </Link>
            {canCreate ? (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0e6b36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529]"
              >
                <IconPlus className="size-4" />
                Create product
              </button>
            ) : null}
          </div>
        </div>

        <div className={cx("mt-7 overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
          <div className="border-b border-white/10 p-4">
            <input
              className={inputClass}
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {actionMsg ? <p className="mt-3 text-right text-sm text-white/65">{actionMsg}</p> : null}
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No products found" description="Create your first product or adjust your search." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-white/[0.015]">
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Image</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Title</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Status</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Stock</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Stock status</th>
                    <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">Price</th>
                    <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-widest text-white/35">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="group border-b border-white/[0.05] transition-colors duration-150 last:border-0 hover:bg-white/[0.025]">
                      <td className="px-5 py-4">
                        <div className="relative h-10 w-16 overflow-hidden rounded-lg ring-1 ring-white/10">
                          <Image
                            src={
                              p.imageUrl ??
                              "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80"
                            }
                            alt={p.title}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-white/90">{p.title}</p>
                        {p.description ? <p className="mt-1 line-clamp-1 text-xs text-white/55">{p.description}</p> : null}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => canUpdate && void toggleActive(p)}
                          disabled={!canUpdate}
                          className={cx(
                            "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 transition",
                            p.active
                              ? "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25 hover:bg-emerald-500/15"
                              : "bg-white/5 text-white/65 ring-white/10 hover:bg-white/10",
                            !canUpdate && "cursor-not-allowed opacity-65 hover:bg-inherit",
                          )}
                          title={
                            canUpdate
                              ? p.active
                                ? "Click to hide from customers"
                                : "Click to show to customers"
                              : "Read-only access"
                          }
                        >
                          {p.active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-white/80">{p.stockQty}</td>
                      <td className="px-5 py-4">
                        <span
                          className={cx(
                            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1",
                            p.stockQty > 0
                              ? "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25"
                              : "bg-rose-500/10 text-rose-200 ring-rose-300/25",
                          )}
                        >
                          <span
                            className={cx(
                              "inline-block size-1.5 rounded-full",
                              p.stockQty > 0 ? "bg-emerald-300" : "bg-rose-300",
                            )}
                          />
                          {p.stockQty > 0 ? "In stock" : "Out of stock"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-white/80">
                        {(p.priceCents / 100).toFixed(2)} {p.currency}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {canUpdate ? (
                          <button
                            type="button"
                            onClick={() => setEditRow(p)}
                            className="mr-2 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10"
                          >
                            <IconPencil className="size-3.5" />
                            Edit
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => setDeleteRow(p)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/15"
                          >
                            <IconTrash className="size-3.5" />
                            Delete
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {canCreate ? <ProductModal open={createOpen} mode="create" onClose={() => setCreateOpen(false)} onSaved={load} /> : null}
        {canUpdate ? (
          <ProductModal
            open={Boolean(editRow)}
            mode="edit"
            initial={editRow}
            onClose={() => setEditRow(null)}
            onSaved={load}
          />
        ) : null}

        {canDelete && deleteRow ? (
          <div
            className="fixed inset-0 z-[101] flex items-start justify-center bg-black/60 px-4 pt-28 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(e) => e.target === e.currentTarget && setDeleteRow(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0b0f1b] p-6 shadow-2xl"
              role="dialog"
              aria-modal
              onMouseDown={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white">Delete product</h3>
              <p className="mt-2 text-sm text-white/65">
                Delete <span className="font-medium text-white/90">{deleteRow.title}</span>? This will remove it from the
                public products page.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteRow(null)}
                  className="rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = deleteRow.id;
                    setDeleteRow(null);
                    void removeOne(id);
                  }}
                  className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
                >
                  <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>Delete</>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

