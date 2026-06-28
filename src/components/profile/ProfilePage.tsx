"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SessionUser } from "@/components/auth/UserMenu";
import { notifyAuthChanged } from "@/components/auth/authEvents";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { roleLabel } from "@/lib/rbacShared";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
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

function IconUser(props: React.SVGProps<SVGSVGElement>) {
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

function IconEnvelope(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function IconLock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

function IconShare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.367-2.684z"
      />
    </svg>
  );
}

function IconArrowRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
    </svg>
  );
}

function IconUpload(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  );
}

export type ProfilePageProps = {
  /** When true, omit full-page background and top padding (used inside settings layout). */
  embedded?: boolean;
};

export function ProfilePage({ embedded = false }: ProfilePageProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" });
    const d = (await r.json()) as { user: SessionUser | null };
    setUser(d.user ?? null);
    if (d.user) {
      setFullName(d.user.name ?? d.user.username ?? "");
      setEmail(d.user.email);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadUser();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadUser]);

  const displayName = user?.username ?? user?.name ?? user?.email?.split("@")[0] ?? "Member";

  const handleSaveProfile = async () => {
    if (!user) return;
    setProfileError(null);
    setProfileMessage(null);
    setProfileSaving(true);
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.PROFILE, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name: fullName.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; user?: SessionUser };
      if (!res.ok) {
        setProfileError(typeof data.error === "string" ? data.error : "Could not save profile");
        return;
      }
      if (data.user) {
        setUser(data.user);
        setFullName(data.user.name ?? data.user.username ?? "");
      }
      setProfileMessage("Profile updated.");
      notifyAuthChanged();
      router.refresh();
    } catch {
      setProfileError("Something went wrong");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAvatarFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !user) return;
    setAvatarError(null);
    setAvatarUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch(API_ENDPOINTS.AUTH.AVATAR, {
        method: "POST",
        body: fd,
        credentials: "same-origin",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; avatarUrl?: string };
      if (!res.ok) {
        setAvatarError(typeof data.error === "string" ? data.error : "Upload failed");
        return;
      }
      await loadUser();
      notifyAuthChanged();
      router.refresh();
    } catch {
      setAvatarError("Something went wrong");
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }
    setPasswordSaving(true);
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.PASSWORD, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setPasswordError(typeof data.error === "string" ? data.error : "Could not update password");
        return;
      }
      setPasswordMessage("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError("Something went wrong");
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <main
        className={cx(
          "relative isolate overflow-x-hidden text-white",
          embedded ? "min-h-0 flex-1" : "min-h-screen",
        )}
      >
        {!embedded && <UnifiedPageBackground />}
        <div
          className={cx(
            "mx-auto w-full max-w-4xl px-4 sm:px-6",
            embedded ? "pt-8" : "pt-24",
          )}
        >
          {/* Profile card skeleton */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
            <div className="h-40 sm:h-48 animate-pulse bg-white/[0.03]" />
            <div className="px-4 pb-6 sm:px-8">
              <div className="-mt-14 flex items-end gap-6 sm:-mt-16">
                <div className="size-28 sm:size-32 shrink-0 animate-pulse rounded-full bg-white/[0.06] border-4 border-[#0a0f18]" />
                <div className="flex-1 space-y-2 pb-2">
                  <div className="h-6 w-40 animate-pulse rounded-lg bg-white/[0.06]" />
                  <div className="h-4 w-56 animate-pulse rounded-lg bg-white/[0.06]" />
                </div>
              </div>
            </div>
          </div>
          {/* Form skeleton */}
          <div className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 sm:p-8">
            <div className="space-y-2 mb-8">
              <div className="h-6 w-36 animate-pulse rounded-lg bg-white/[0.06]" />
              <div className="h-4 w-72 animate-pulse rounded-lg bg-white/[0.06]" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="h-3 w-20 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-10 w-full animate-pulse rounded-xl bg-white/[0.06]" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-16 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-10 w-full animate-pulse rounded-xl bg-white/[0.06]" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main
        className={cx(
          "relative isolate overflow-x-hidden text-white",
          embedded ? "min-h-0 flex-1" : "min-h-screen",
        )}
      >
        {!embedded && <UnifiedPageBackground />}
        <div
          className={cx(
            "mx-auto w-full max-w-lg px-4 pb-16 text-center sm:px-6",
            embedded ? "pt-12" : "pt-28",
          )}
        >
          <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
          <p className="mt-3 text-sm text-white/70">Sign in to view and edit your profile.</p>
          <Link
            href="/login"
            className={cx(
              "mt-6 inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium",
              "bg-[#0e6b36] text-white shadow-lg shadow-[#0e6b36]/25 transition hover:bg-[#0a5529]",
            )}
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const avatarSrc = user.avatarUrl ?? null;

  return (
    <main
      className={cx(
        "relative isolate overflow-x-hidden text-white",
        embedded ? "min-h-0 flex-1 pb-12" : "min-h-screen pb-20",
      )}
    >
      {!embedded && <UnifiedPageBackground />}

      <div
        className={cx(
          "mx-auto w-full max-w-4xl px-4 sm:px-6",
          embedded ? "pt-6 sm:pt-8" : "pt-20 sm:pt-24",
        )}
      >
        <section className={cx("overflow-hidden rounded-2xl", settingsPanelSurfaceClass)}>
          <div className="relative h-40 sm:h-48">
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#1a1030] via-[#0d1525] to-[#050913]"
              aria-hidden
            />
            <div
              className="absolute inset-0 opacity-40 [background-image:url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.06\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]"
              aria-hidden
            />
            <button
              type="button"
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/45"
              aria-label="Edit cover (coming soon)"
            >
              <IconPencil className="size-3.5" />
              Edit
            </button>
          </div>

          <div className="relative px-4 pb-6 pt-0 sm:px-8">
            <div className="-mt-14 flex flex-col gap-6 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
                <div
                  className="relative inline-flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#0a0f18] bg-gradient-to-br from-[#0e6b36]/40 to-[#050913] text-white shadow-xl ring-1 ring-white/10 sm:size-32"
                  aria-hidden
                >
                  {avatarSrc ? (
                    <Image
                      src={avatarSrc}
                      alt=""
                      width={128}
                      height={128}
                      className="size-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <IconUser className="size-14 text-white/90 sm:size-16" />
                  )}
                </div>
                <div className="min-w-0 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{displayName}</h1>
                    <span className="rounded-full bg-[#0e6b36]/25 px-2 py-0.5 text-xs font-medium text-[#b8f0d0] ring-1 ring-[#0e6b36]/35">
                      {roleLabel(user.role)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-white/60">{user.email}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10"
                >
                  <IconShare className="size-4" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/panel")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529]"
                >
                  Customer panel
                  <IconArrowRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className={cx("mt-8 rounded-2xl p-6 sm:p-8", settingsPanelSurfaceClass)}>
          <div className="max-w-2xl">
            <h2 className="text-lg font-semibold tracking-tight">Personal info</h2>
            <p className="mt-1 text-sm text-white/60">Update your display name. Email is tied to your account and cannot be changed here.</p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <label className="block sm:col-span-1">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-white/50">Full name</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  <IconUser className="size-4" />
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/25 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/30 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30"
                  placeholder="Your name"
                  autoComplete="name"
                />
              </span>
            </label>
            <label className="block sm:col-span-1">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-white/50">Email</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  <IconEnvelope className="size-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-3 text-sm text-white/60"
                />
              </span>
            </label>
          </div>

          {(profileError || profileMessage) && (
            <p className={cx("mt-4 text-sm", profileError ? "text-red-300" : "text-emerald-300/95")}>
              {profileError ?? profileMessage}
            </p>
          )}

          <div className="mt-10">
            <h3 className="text-sm font-medium text-white/80">Change avatar</h3>
            <p className="mt-1 text-xs text-white/45">JPEG, PNG, WebP, or GIF — max 10 MB.</p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative inline-flex size-16 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5">
                {avatarSrc ? (
                  <Image src={avatarSrc} alt="" width={64} height={64} className="size-full object-cover" unoptimized />
                ) : (
                  <span className="flex size-full items-center justify-center">
                    <IconUser className="size-8 text-white/70" />
                  </span>
                )}
              </div>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleAvatarFiles(e.dataTransfer.files);
                }}
                className={cx(
                  "flex min-h-[120px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/20 px-4 py-6 text-center transition",
                  avatarUploading ? "pointer-events-none opacity-60" : "hover:border-[#0e6b36]/40 hover:bg-white/[0.04]",
                )}
              >
                <IconUpload className="size-8 text-white/40" />
                <span className="mt-2 text-sm text-white/70">
                  <span className="font-medium text-[#c4b5fd]">Click here</span> to upload or drag a file
                </span>
                <span className="mt-1 text-xs text-white/45">Your image is shown across your account.</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={avatarUploading}
                  onChange={(e) => void handleAvatarFiles(e.target.files)}
                />
              </label>
            </div>
            {avatarError ? <p className="mt-3 text-sm text-red-300">{avatarError}</p> : null}
            {avatarUploading ? <p className="mt-3 text-sm text-white/50">Uploading…</p> : null}
          </div>

          <div className="mt-10 flex justify-end border-t border-white/10 pt-8">
            <button
              type="button"
              disabled={profileSaving}
              onClick={() => void handleSaveProfile()}
              className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/15 disabled:opacity-50"
            >
              {profileSaving ? "Saving…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>Save changes</>}
            </button>
          </div>
        </section>

        <section className={cx("mt-8 rounded-2xl p-6 sm:p-8", settingsPanelSurfaceClass)}>
          <h2 className="text-lg font-semibold tracking-tight">Change password</h2>
          <p className="mt-1 text-sm text-white/60">Use a strong password you do not reuse elsewhere.</p>

          <form onSubmit={handleChangePassword} className="mt-8 grid max-w-xl gap-5">
            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-white/50">Current password</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  <IconLock className="size-4" />
                </span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/25 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/30 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30"
                  autoComplete="current-password"
                  required
                />
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-white/50">New password</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  <IconLock className="size-4" />
                </span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/25 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/30 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-white/50">Confirm new password</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35">
                  <IconLock className="size-4" />
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/25 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/30 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </span>
            </label>
            {(passwordError || passwordMessage) && (
              <p className={cx("text-sm", passwordError ? "text-red-300" : "text-emerald-300/95")}>
                {passwordError ?? passwordMessage}
              </p>
            )}
            <div>
              <button
                type="submit"
                disabled={passwordSaving}
                className="rounded-xl bg-[#0e6b36] px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529] disabled:opacity-50"
              >
                {passwordSaving ? "Updating…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>Update password</>}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
