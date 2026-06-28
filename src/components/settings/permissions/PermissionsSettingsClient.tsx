"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { notifyAuthChanged } from "@/components/auth/authEvents";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { AlertBanner, SkeletonPermissionGrid } from "@/components/ui/Skeletons";
import { PERMISSION_UI_GROUPS } from "@/lib/permissionUiGroups";
import type { AppPermission, AppRole } from "@/lib/permissions";
import { APP_ROLES } from "@/lib/permissions";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type BooleanMatrix = Record<AppRole, Record<AppPermission, boolean>>;

function deepCloneMatrix(m: BooleanMatrix): BooleanMatrix {
  return JSON.parse(JSON.stringify(m)) as BooleanMatrix;
}

function editableSlice(matrix: BooleanMatrix): Pick<BooleanMatrix, "ADMIN" | "SUPPORT" | "MODERATOR" | "CLIENT"> {
  return {
    ADMIN: matrix.ADMIN,
    SUPPORT: matrix.SUPPORT,
    MODERATOR: matrix.MODERATOR,
    CLIENT: matrix.CLIENT,
  };
}

function serializeEditable(matrix: BooleanMatrix) {
  return JSON.stringify(editableSlice(matrix));
}

function Toggle({
  on,
  disabled,
  onToggle,
  label,
}: {
  on: boolean;
  disabled?: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="text-sm text-white/80">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        disabled={disabled}
        onClick={() => {
          if (!disabled) onToggle();
        }}
        className={cx(
          "relative h-7 w-12 shrink-0 rounded-full border transition",
          on
            ? "border-[#0e6b36]/50 bg-[#0e6b36]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            : "border-white/15 bg-black/35",
          disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:border-white/25",
        )}
      >
        <span
          className={cx(
            "absolute top-0.5 size-6 rounded-full bg-white shadow transition",
            on ? "left-[calc(100%-1.625rem)]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function PermissionsSettingsClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [matrix, setMatrix] = useState<BooleanMatrix | null>(null);
  const [baseline, setBaseline] = useState("");
  const [activeRole, setActiveRole] = useState<AppRole>("OWNER");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(API_ENDPOINTS.SETTINGS.PERMISSIONS, { credentials: "include" });
      const data = (await res.json().catch(() => ({}))) as { matrix?: BooleanMatrix; error?: string };
      if (!res.ok) {
        setLoadError(typeof data.error === "string" ? data.error : "Could not load permissions");
        setMatrix(null);
        return;
      }
      if (!data.matrix) {
        setLoadError("Invalid response");
        setMatrix(null);
        return;
      }
      const m = deepCloneMatrix(data.matrix);
      setMatrix(m);
      setBaseline(serializeEditable(m));
    } catch {
      setLoadError("Could not load permissions");
      setMatrix(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dirty = matrix != null && serializeEditable(matrix) !== baseline;

  const setPerm = useCallback((role: AppRole, perm: AppPermission, value: boolean) => {
    setMatrix((prev) => {
      if (!prev) return prev;
      const next = deepCloneMatrix(prev);
      next[role] = { ...next[role], [perm]: value };
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!matrix) return;
    setSaving(true);
    try {
      const res = await fetch(API_ENDPOINTS.SETTINGS.PERMISSIONS, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matrix: editableSlice(matrix) }),
      });
      const data = (await res.json().catch(() => ({}))) as { matrix?: BooleanMatrix; error?: unknown };
      if (!res.ok) {
        const err = data.error;
        const msg =
          typeof err === "string"
            ? err
            : err && typeof err === "object"
              ? "Validation failed"
              : "Could not save changes";
        showToast("error", msg);
        setSaving(false);
        return;
      }
      if (data.matrix) {
        const m = deepCloneMatrix(data.matrix as BooleanMatrix);
        setMatrix(m);
        setBaseline(serializeEditable(m));
      }
      notifyAuthChanged();
      router.refresh();
      showToast("success", "Permissions saved. Other tabs will pick this up on refresh.");
    } catch {
      showToast("error", "Could not save changes");
    } finally {
      setSaving(false);
    }
  }, [matrix, router, showToast]);

  const handleReset = useCallback(async () => {
    if (!window.confirm("Reset all role permission overrides to built-in defaults?")) return;
    setSaving(true);
    try {
      const res = await fetch(API_ENDPOINTS.SETTINGS.PERMISSIONS_RESET, {
        method: "POST",
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as { matrix?: BooleanMatrix; error?: string };
      if (!res.ok) {
        showToast("error", typeof data.error === "string" ? data.error : "Reset failed");
        setSaving(false);
        return;
      }
      if (data.matrix) {
        const m = deepCloneMatrix(data.matrix as BooleanMatrix);
        setMatrix(m);
        setBaseline(serializeEditable(m));
      }
      notifyAuthChanged();
      router.refresh();
      showToast("success", "Defaults restored.");
    } catch {
      showToast("error", "Reset failed");
    } finally {
      setSaving(false);
    }
  }, [router, showToast]);

  const ownerNote = useMemo(
    () => (
      <div
        className={cx(
          "rounded-xl border border-[#0e6b36]/25 bg-[#0e6b36]/10 px-4 py-3 text-sm text-[#b8f0d0]",
          settingsPanelSurfaceClass,
        )}
      >
        <p className="font-medium text-white">OWNER always has full access.</p>
        <p className="mt-1 text-white/70">This role cannot be restricted and is not stored in the database.</p>
      </div>
    ),
    [],
  );

  if (loading) {
    return (
      <div className="relative min-h-full px-4 pb-16 pt-8 text-white sm:px-6 sm:pt-10">
        <div className="space-y-2 mb-8">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-4 w-80 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="flex gap-2 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 w-24 animate-pulse rounded-xl bg-white/[0.06]" />
          ))}
        </div>
        <SkeletonPermissionGrid groups={4} />
      </div>
    );
  }

  if (loadError || !matrix) {
    return (
      <div className="relative min-h-full px-4 pb-16 pt-8 text-white sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-bold tracking-tight">Permissions</h1>
        <div className="mt-5">
          <AlertBanner type="error" message={loadError ?? "Something went wrong."} />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full overflow-x-hidden text-white">
      {toast ? (
        <div
          className={cx(
            "fixed left-1/2 top-20 z-50 w-[min(92vw,28rem)] -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur",
            toast.type === "success"
              ? "border-emerald-400/30 bg-emerald-950/90 text-emerald-100"
              : "border-rose-400/35 bg-rose-950/90 text-rose-100",
          )}
          role="status"
        >
          {toast.message}
        </div>
      ) : null}

      <div className="relative mx-auto w-full max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Permissions</h1>
              {dirty ? (
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-100">
                  Unsaved changes
                </span>
              ) : null}
            </div>
            <p className="mt-2 max-w-2xl text-sm text-white/65">
              Control what each staff role can access. Changes apply to the sidebar, settings pages, and API checks
              immediately after save.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={saving}
              className="rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/85 transition hover:bg-white/10 disabled:opacity-50"
            >
              <svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" /></svg>
              Reset to defaults
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !dirty}
              className="rounded-xl bg-[#0e6b36] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529] disabled:opacity-45"
            >
              {saving ? "Saving…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>Save changes</>}
            </button>
          </div>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {APP_ROLES.map((role) => {
            const active = activeRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setActiveRole(role)}
                className={cx(
                  "shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition",
                  active
                    ? "border-[#0e6b36]/45 bg-[#0e6b36]/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "border-white/10 bg-black/25 text-white/75 hover:border-white/20 hover:text-white",
                )}
              >
                {role === "OWNER" ? "Owner" : role === "ADMIN" ? "Admin" : role.charAt(0) + role.slice(1).toLowerCase()}
              </button>
            );
          })}
        </div>

        <div className="mt-8 space-y-6">
          {activeRole === "OWNER" ? (
            <>
              {ownerNote}
              <div className="grid gap-4 sm:grid-cols-2">
                {PERMISSION_UI_GROUPS.map((group) => (
                  <section
                    key={group.id}
                    className={cx("rounded-2xl border border-white/10 p-5", settingsPanelSurfaceClass)}
                  >
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-white/55">{group.title}</h2>
                    <div className="mt-3 divide-y divide-white/10">
                      {group.permissions.map((perm) => (
                        <Toggle key={perm} on={Boolean(matrix.OWNER[perm])} disabled label={perm} onToggle={() => {}} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {PERMISSION_UI_GROUPS.map((group) => (
                <section
                  key={group.id}
                  className={cx("rounded-2xl border border-white/10 p-5", settingsPanelSurfaceClass)}
                >
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-white/55">{group.title}</h2>
                  <div className="mt-3 divide-y divide-white/10">
                    {group.permissions.map((perm) => (
                      <Toggle
                        key={perm}
                        on={Boolean(matrix[activeRole][perm])}
                        onToggle={() => setPerm(activeRole, perm, !matrix[activeRole][perm])}
                        label={perm}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <p className="mt-10 text-xs text-white/45">
          Tip: ADMIN must keep <span className="font-mono text-white/60">settings.view</span> so administrators can open
          this area.
        </p>
      </div>
    </div>
  );
}
