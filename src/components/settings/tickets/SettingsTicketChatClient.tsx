"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { roleLabel, hasPermission } from "@/lib/rbacShared";
import { SkeletonChat, AlertBanner } from "@/components/ui/Skeletons";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type TicketStatus = "OPEN" | "PENDING" | "ANSWERED" | "CLOSED";

type TicketInfo = {
  id: string;
  status: TicketStatus;
  remark: string;
  productId: string | null;
  productName: string;
  productPriceCents: number;
  currency: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  user: {
    id: string;
    name: string | null;
    email: string;
    username: string;
    avatarUrl: string | null;
    role: string;
  };
};

type SenderInfo = {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
  role: string;
};

type AttachmentInfo = {
  id: string;
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
};

type TicketMessageRow = {
  id: string;
  message: string;
  createdAt: string;
  updatedAt: string;
  sender: SenderInfo;
  attachments?: AttachmentInfo[];
};

type PendingUpload = {
  id: string;
  file: File;
  preview?: string;
  status: "uploading" | "done" | "error";
  url?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  error?: string;
};

type MeResponse = {
  user?: { role?: string; permissions?: string[] } | null;
};

function formatMoney(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function formatDateTime(isoOrDate: string | Date) {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusPill(status: TicketStatus) {
  if (status === "CLOSED") return { label: "Closed", className: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/20", dot: "bg-emerald-400" };
  if (status === "ANSWERED") return { label: "Answered", className: "bg-sky-500/10 text-sky-300 ring-sky-400/20", dot: "bg-sky-400" };
  if (status === "OPEN") return { label: "Open", className: "bg-indigo-500/10 text-indigo-300 ring-indigo-400/20", dot: "bg-indigo-400" };
  return { label: "Pending", className: "bg-teal-500/10 text-teal-300 ring-teal-400/20", dot: "bg-teal-400" };
}

function initials(nameOrEmail: string) {
  const raw = nameOrEmail.trim();
  if (!raw) return "?";
  const parts = raw.split(/\s+/).slice(0, 2);
  const letters = parts.map((p) => p[0]?.toUpperCase()).filter(Boolean);
  return letters.join("") || raw[0]!.toUpperCase();
}

function isImageType(type: string) {
  return type.startsWith("image/");
}

function AttachmentDisplay({ att }: { att: AttachmentInfo }) {
  if (isImageType(att.fileType)) {
    return (
      <a href={att.url} target="_blank" rel="noopener noreferrer" className="group/att block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={att.url}
          alt={att.fileName}
          className="max-h-48 max-w-full rounded-lg ring-1 ring-white/[0.08] transition group-hover/att:ring-teal-400/30"
          loading="lazy"
        />
        <p className="mt-1 text-[10px] text-white/35 group-hover/att:text-white/50 transition">{att.fileName}</p>
      </a>
    );
  }
  return (
    <a
      href={att.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/att inline-flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-3 py-2 ring-1 ring-white/[0.07] transition hover:bg-white/[0.07] hover:ring-white/[0.12]"
    >
      <div className="flex size-8 items-center justify-center rounded-lg bg-teal-500/10 ring-1 ring-teal-400/20">
        <svg className="size-4 text-teal-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-white/80 group-hover/att:text-white">{att.fileName}</p>
        <p className="text-[10px] text-white/35">{formatFileSize(att.fileSize)}</p>
      </div>
      <svg className="size-3.5 shrink-0 text-white/30 group-hover/att:text-white/60 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    </a>
  );
}

const statusBtnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold ring-1 transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40";

export function SettingsTicketChatClient(props: {
  ticketId: string;
  initialTicket: TicketInfo;
  currentUserId: string;
}) {
  const [me, setMe] = useState<{ role: string; permissions?: string[] } | null>(null);
  const [ticket, setTicket] = useState<TicketInfo>(props.initialTicket);
  const [items, setItems] = useState<TicketMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [busyStatus, setBusyStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canReply = me ? hasPermission({ role: me.role as never, permissions: me.permissions as never }, "tickets.reply") : false;
  const canClose = me ? hasPermission({ role: me.role as never, permissions: me.permissions as never }, "tickets.close") : false;
  const uploadsInProgress = pendingUploads.some((u) => u.status === "uploading");
  const readyAttachments = pendingUploads.filter((u) => u.status === "done");

  const loadMe = useCallback(async () => {
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "include" });
      const data = (await res.json().catch(() => ({}))) as MeResponse;
      setMe(data.user?.role ? { role: data.user.role, permissions: data.user.permissions } : null);
    } catch {
      setMe(null);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.MESSAGES(encodeURIComponent(props.ticketId)), { method: "GET" });
      const data = (await res.json().catch(() => ({}))) as {
        ticket?: Omit<TicketInfo, "user">;
        items?: TicketMessageRow[];
        error?: string;
      };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to load messages");
        setItems([]);
        setLoading(false);
        return;
      }
      if (data.ticket) setTicket((prev) => ({ ...prev, ...data.ticket }));
      setItems(Array.isArray(data.items) ? data.items : []);
      setLoading(false);
    } catch {
      setError("Failed to load messages");
      setItems([]);
      setLoading(false);
    }
  }, [props.ticketId]);

  async function uploadFile(file: File) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;

    setPendingUploads((prev) => [...prev, { id, file, preview, status: "uploading" }]);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(API_ENDPOINTS.UPLOADS.TICKET_ATTACHMENT, {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        fileName?: string;
        fileType?: string;
        fileSize?: number;
        error?: string;
        details?: string;
      };
      if (!res.ok || !data.url) {
        const msg = data.details ? `${data.error}: ${data.details}` : (data.error ?? "Upload failed");
        setPendingUploads((prev) =>
          prev.map((u) => (u.id === id ? { ...u, status: "error" as const, error: msg } : u)),
        );
        setError(msg);
        return;
      }
      setPendingUploads((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, status: "done" as const, url: data.url, fileName: data.fileName, fileType: data.fileType, fileSize: data.fileSize }
            : u,
        ),
      );
    } catch {
      setPendingUploads((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: "error" as const, error: "Upload failed" } : u)),
      );
      setError("Upload failed");
    }
  }

  function removeUpload(id: string) {
    setPendingUploads((prev) => {
      const item = prev.find((u) => u.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((u) => u.id !== id);
    });
  }

  function handleFileSelect(files: FileList | null) {
    if (!files) return;
    Array.from(files).forEach((f) => void uploadFile(f));
  }

  async function send() {
    const message = draft.trim();
    if (!message && readyAttachments.length === 0) return;
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const attachments = readyAttachments
        .filter((a) => a.url && a.fileName && a.fileType && a.fileSize)
        .map((a) => ({
          url: a.url!,
          fileName: a.fileName!,
          fileType: a.fileType!,
          fileSize: a.fileSize!,
        }));

      const res = await fetch(API_ENDPOINTS.TICKETS.MESSAGES(encodeURIComponent(props.ticketId)), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message || "(attachment)",
          ...(attachments.length > 0 ? { attachments } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { item?: TicketMessageRow; error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to send message");
        setSending(false);
        return;
      }
      setDraft("");
      pendingUploads.forEach((u) => { if (u.status === "done" && u.preview) URL.revokeObjectURL(u.preview); });
      setPendingUploads((prev) => prev.filter((u) => u.status !== "done"));
      const item = data.item;
      if (item) setItems((prev) => [...prev, item]);
      setTicket((prev) => ({ ...prev, status: "ANSWERED", updatedAt: new Date().toISOString() }));
      setNotice("Reply sent.");
      setSending(false);
    } catch {
      setError("Failed to send message");
      setSending(false);
    }
  }

  async function setStatus(status: TicketStatus) {
    setBusyStatus(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(API_ENDPOINTS.TICKETS.DETAIL(encodeURIComponent(props.ticketId)), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { item?: { status?: TicketStatus }; error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Failed to update ticket");
        setBusyStatus(false);
        return;
      }
      setTicket((prev) => ({ ...prev, status }));
      if (status === "CLOSED") setNotice("Ticket closed.");
      else setNotice("Ticket updated.");
      setBusyStatus(false);
    } catch {
      setError("Failed to update ticket");
      setBusyStatus(false);
    }
  }

  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadMe();
      void refresh();
    }, 0);
    return () => clearTimeout(t);
  }, [loadMe, refresh]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items.length, loading]);

  const pill = useMemo(() => statusPill(ticket.status), [ticket.status]);
  const userLabel = ticket.user.name || ticket.user.username || ticket.user.email;

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Ticket chat</h1>
          <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1", pill.className)}>
            <span className={cx("size-1.5 rounded-full", pill.dot)} />
            {pill.label}
          </span>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-white/55">
          Conversation with <span className="font-medium text-white/80">{userLabel}</span> about{" "}
          <span className="font-medium text-white/80">{ticket.productName}</span>.
        </p>
      </div>

      {error && (
        <div className="mt-5">
          <AlertBanner type="error" message={error} />
        </div>
      )}
      {notice && (
        <div className="mt-5">
          <AlertBanner type="success" message={notice} />
        </div>
      )}

      <div className={cx("mt-6 overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
        <div className="border-b border-white/[0.07] px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35">User</p>
              <p className="mt-1.5 text-sm font-medium text-white/90">{userLabel}</p>
              <p className="mt-0.5 text-xs text-white/40">{ticket.user.email}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35">Price</p>
              <p className="mt-1.5 text-sm font-medium text-white/90">
                {formatMoney(ticket.productPriceCents, ticket.currency)}
              </p>
              <p className="mt-0.5 text-xs text-white/40">Created {formatDateTime(ticket.createdAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
              <button
                type="button"
                onClick={() => void setStatus("OPEN")}
                disabled={!canClose || busyStatus}
                className={cx(statusBtnBase, "bg-indigo-500/10 text-indigo-200 ring-indigo-400/20 hover:bg-indigo-500/20 hover:ring-indigo-400/30")}
              >
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                Reopen
              </button>
              <button
                type="button"
                onClick={() => void setStatus("CLOSED")}
                disabled={!canClose || busyStatus}
                className={cx(statusBtnBase, "bg-emerald-500/10 text-emerald-200 ring-emerald-400/20 hover:bg-emerald-500/20 hover:ring-emerald-400/30")}
              >
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Close
              </button>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-black/25 px-4 py-3 ring-1 ring-white/[0.06]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/35">Remark</p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-white/75">{ticket.remark}</p>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="max-h-[55vh] overflow-y-auto px-6 py-5 [scrollbar-color:rgba(255,255,255,0.08)_transparent] [scrollbar-width:thin]">
            {loading ? (
              <SkeletonChat messages={3} />
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-10">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.07]">
                  <svg className="size-6 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-white/40">No messages yet</p>
                <p className="text-xs text-white/25">Send a reply to start the conversation.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {items.map((m) => {
                  const mine = m.sender.id === props.currentUserId;
                  const displayName = m.sender.name || m.sender.email;
                  const atts = m.attachments ?? [];
                  return (
                    <div key={m.id} className={cx("flex", mine ? "justify-end" : "justify-start")}>
                      <div className={cx("flex max-w-[88%] gap-3 sm:max-w-[72%]", mine ? "flex-row-reverse" : "flex-row")}>
                        {m.sender.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.sender.avatarUrl} alt={displayName} className="size-8 shrink-0 rounded-full ring-1 ring-white/[0.08] sm:size-9" />
                        ) : (
                          <div className={cx(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-1 ring-white/[0.08] sm:size-9",
                            mine ? "bg-teal-500/15 text-teal-300" : "bg-white/[0.06] text-white/70",
                          )}>
                            {initials(displayName)}
                          </div>
                        )}
                        <div
                          className={cx(
                            "rounded-2xl px-4 py-3 shadow-sm ring-1",
                            mine
                              ? "rounded-tr-md bg-teal-500/[0.12] text-white ring-teal-400/20"
                              : "rounded-tl-md bg-white/[0.04] text-white/90 ring-white/[0.07]",
                          )}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <p className="text-xs font-semibold text-white/80">
                              {displayName}
                              <span className="ml-1.5 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-white/40">
                                {roleLabel(m.sender.role)}
                              </span>
                            </p>
                            <p className="text-[10px] tabular-nums text-white/35">{formatDateTime(m.createdAt)}</p>
                          </div>
                          <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-white/80">{m.message}</p>
                          {atts.length > 0 && (
                            <div className="mt-2.5 flex flex-col gap-2">
                              {atts.map((att) => (
                                <AttachmentDisplay key={att.id} att={att} />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-white/[0.07] px-6 py-4">
            {/* Pending uploads preview */}
            {pendingUploads.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {pendingUploads.map((u) => (
                  <div key={u.id} className="relative rounded-lg bg-white/[0.04] p-1.5 ring-1 ring-white/[0.07]">
                    {u.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={u.preview} alt={u.file.name} className="h-16 w-auto rounded-md object-cover" />
                    ) : (
                      <div className="flex h-16 w-20 items-center justify-center rounded-md bg-white/[0.04]">
                        <svg className="size-5 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                      </div>
                    )}
                    {u.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50">
                        <div className="size-5 animate-spin rounded-full border-2 border-white/20 border-t-teal-400" />
                      </div>
                    )}
                    {u.status === "error" && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50" title={u.error}>
                        <svg className="size-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                        </svg>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeUpload(u.id)}
                      className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-black/80 text-white/60 ring-1 ring-white/20 transition hover:text-white"
                    >
                      <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    <p className="mt-1 max-w-[80px] truncate text-[9px] text-white/40">{u.file.name}</p>
                    {u.status === "error" && u.error && (
                      <p className="mt-0.5 max-w-[120px] truncate text-[9px] text-rose-400/80" title={u.error}>{u.error}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={!canReply || sending}
                  rows={3}
                  className="w-full resize-none rounded-xl bg-black/25 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-white/30 ring-1 ring-white/[0.07] transition-all duration-200 focus:outline-none focus:ring-teal-400/30 focus:bg-black/30 disabled:opacity-50"
                  placeholder={canReply ? "Write your reply…" : "You do not have permission to reply"}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canReply && !sending && (draft.trim() || readyAttachments.length > 0)) {
                      void send();
                    }
                  }}
                />
              </div>
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.json,.csv,.txt"
                  onChange={(e) => {
                    handleFileSelect(e.target.files);
                    e.currentTarget.value = "";
                  }}
                  disabled={!canReply || sending}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!canReply || sending}
                  className="inline-flex items-center justify-center rounded-xl bg-white/[0.05] px-3 py-2.5 text-white/50 ring-1 ring-white/[0.08] transition-all duration-200 hover:bg-white/[0.08] hover:text-white/70 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
                  title="Attach file"
                >
                  <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => void send()}
                  disabled={!canReply || sending || uploadsInProgress || (!draft.trim() && readyAttachments.length === 0)}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500/20 px-5 py-2.5 text-sm font-semibold text-teal-100 ring-1 ring-teal-400/25 transition-all duration-200 hover:bg-teal-500/30 hover:ring-teal-400/35 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
                >
                  {sending ? (
                    <>
                      <div className="size-3.5 animate-spin rounded-full border-2 border-teal-300/30 border-t-teal-300" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <svg className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                      </svg>
                      Send
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
