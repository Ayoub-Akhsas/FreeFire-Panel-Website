"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type ProductItem = {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  imageUrl: string | null;
};

type TicketCreateModalProps = {
  open: boolean;
  onClose: () => void;
};

function formatMoney(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function IconClose(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6l-12 12" />
    </svg>
  );
}

function IconTicket(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v2.1a1.9 1.9 0 0 0 0 3.8v2.1A2.5 2.5 0 0 1 16.5 18h-9A2.5 2.5 0 0 1 5 15.5v-2.1a1.9 1.9 0 0 0 0-3.8V7.5Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v1.2M12 10.8V12M12 13.6v1.2" />
    </svg>
  );
}

export function TicketCreateModal({ open, onClose }: TicketCreateModalProps) {
  const titleId = useId();
  const selectId = useId();
  const textareaId = useId();
  const onCloseRef = useRef(onClose);
  const [mounted, setMounted] = useState(false);

  const [loadingProducts, setLoadingProducts] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [remark, setRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    setError(null);
    setSuccess(null);
    setSubmitting(false);
    setRemark("");
    setSelectedProductId("");

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingProducts(true);
    setError(null);
    (async () => {
      try {
        const res = await fetch(API_ENDPOINTS.PRODUCTS.BASE, { method: "GET" });
        const data = (await res.json().catch(() => ({}))) as { items?: ProductItem[]; error?: string };
        if (!res.ok) {
          if (!cancelled) setError(typeof data.error === "string" ? data.error : "Failed to load products");
          return;
        }
        const items = Array.isArray(data.items) ? data.items : [];
        if (!cancelled) setProducts(items);
      } catch {
        if (!cancelled) setError("Failed to load products");
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const canSubmit = Boolean(selectedProductId) && remark.trim().length >= 3 && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleanedRemark = remark.trim();
    if (!selectedProductId) {
      setError("Please select a product.");
      return;
    }
    if (cleanedRemark.length < 3) {
      setError("Please describe your issue (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: selectedProductId, remark: cleanedRemark }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to create ticket");
        setSubmitting(false);
        return;
      }
      setSuccess("Ticket created successfully.");
      setSubmitting(false);
      // close shortly after success for a smoother UX
      setTimeout(() => onCloseRef.current(), 650);
    } catch {
      setError("Failed to create ticket");
      setSubmitting(false);
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[210] flex min-h-0 items-center justify-center overflow-y-auto p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        aria-label="Close ticket modal"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          "relative z-10 w-full max-w-[980px] overflow-hidden rounded-3xl",
          "shadow-[0_25px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15",
          "bg-[#070b14]/95 backdrop-blur-xl",
          "max-h-[90vh] overflow-y-auto modal-scroll",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#0e6b36]/20 ring-1 ring-[#0e6b36]/35">
              <IconTicket className="size-5 text-[#b8f0d0]" />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Open Ticket
              </h2>
              <p className="mt-0.5 text-xs text-white/55">Select a product and describe your issue or request.</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-2xl p-2 text-white/60 transition hover:bg-white/5 hover:text-white"
            onClick={onClose}
            aria-label="Close"
          >
            <IconClose className="size-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-0 md:grid-cols-[1.1fr_0.9fr]">
          <form className="p-6 sm:p-8" onSubmit={handleSubmit}>
            {error ? (
              <p className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200" role="alert">
                {error}
              </p>
            ) : null}
            {success ? (
              <p className="mb-5 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200" role="status">
                {success}
              </p>
            ) : null}

            <div>
              <label htmlFor={selectId} className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/55">
                Product
              </label>
              <div className="relative">
                <select
                  id={selectId}
                  value={selectedProductId}
                  disabled={loadingProducts || submitting}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className={cx(
                    "w-full appearance-none rounded-2xl border border-white/10 bg-black/25 px-4 py-3.5 text-sm text-white",
                    "outline-none transition focus:border-[#1a8f4a]/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#0e6b36]/30",
                    "disabled:opacity-60",
                    "[color-scheme:dark]",
                  )}
                >
                  <option value="" className="bg-[#0b0f1b] text-white">
                    {loadingProducts ? "Loading products..." : "Select a product"}
                  </option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#0b0f1b] text-white">
                      {p.title}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/50">
                  ▾
                </span>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor={textareaId} className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/55">
                Remark / Description
              </label>
              <textarea
                id={textareaId}
                value={remark}
                disabled={submitting}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Describe your issue or request..."
                className={cx(
                  "min-h-[160px] w-full resize-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm text-white",
                  "placeholder:text-white/35 outline-none transition",
                  "focus:border-[#1a8f4a]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#0e6b36]/30",
                  "disabled:opacity-60",
                )}
              />
              <p className="mt-2 text-xs text-white/45">
                {remark.trim().length}/4000
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-white/80 ring-1 ring-white/15 transition hover:bg-white/5 hover:text-white disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={cx(
                  "inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-semibold text-white transition",
                  "bg-[#0e6b36] shadow-[0_10px_30px_-12px_rgba(14,107,54,0.75)] hover:bg-[#14b34d]",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                {submitting ? "Submitting…" : "Submit"}
              </button>
            </div>
          </form>

          <div className="border-t border-white/10 bg-black/20 p-6 sm:p-8 md:border-l md:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">Selected product</p>

            {selectedProduct ? (
              <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] ring-1 ring-white/5">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/30">
                  {selectedProduct.imageUrl ? (
                    <Image
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.title}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 420px"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-sm text-white/45">
                      No image available
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-white/90">{selectedProduct.title}</p>
                      <p className="mt-1 line-clamp-3 text-sm leading-6 text-white/60">
                        {selectedProduct.description ?? "No description provided."}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-2xl bg-[#0e6b36]/15 px-3 py-2 text-sm font-semibold text-[#b8f0d0] ring-1 ring-[#0e6b36]/30">
                      {formatMoney(selectedProduct.priceCents, selectedProduct.currency)}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5 text-sm text-white/55">
                Choose a product to preview its details.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

