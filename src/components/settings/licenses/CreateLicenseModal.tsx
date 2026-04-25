"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { DEFAULT_LICENSE_KEY_FORMAT } from "@/lib/licenseKeyGenerator";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const labelClass = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45";
const subtextClass = "mt-1 text-[11px] leading-snug text-white/40";
const fieldClass =
  "w-full rounded-lg border border-[#30363D] bg-[#161B22] px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[#38BDF8]/50 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20";
const checkboxClass =
  "size-4 shrink-0 rounded border-[#30363D] bg-[#0d1117] text-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/30";

function IconX(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  /** Called after the license is stored in the database. */
  onCreated?: () => void | Promise<void>;
};

export function CreateLicenseModal({ open, onClose, onCreated }: Props) {
  const formId = useId();
  const [email, setEmail] = useState("");
  const [subscription, setSubscription] = useState("");
  const [deviceLimit, setDeviceLimit] = useState(1);
  const [unlimitedDevices, setUnlimitedDevices] = useState(false);
  const [expiryAmount, setExpiryAmount] = useState(1);
  const [expiryUnit, setExpiryUnit] = useState<"days" | "weeks" | "months">("days");
  const [freezeExpiryUntilFirstActivation, setFreezeExpiryUntilFirstActivation] = useState(false);
  const [disableUserPanelAccess, setDisableUserPanelAccess] = useState(false);
  const [note, setNote] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [keyPrefix, setKeyPrefix] = useState(DEFAULT_LICENSE_KEY_FORMAT.prefix);
  const [segmentCount, setSegmentCount] = useState(DEFAULT_LICENSE_KEY_FORMAT.segmentCount);
  const [segmentLength, setSegmentLength] = useState(DEFAULT_LICENSE_KEY_FORMAT.segmentLength);
  const [keySeparator, setKeySeparator] = useState(DEFAULT_LICENSE_KEY_FORMAT.separator);
  const [keyUppercase, setKeyUppercase] = useState(DEFAULT_LICENSE_KEY_FORMAT.uppercase);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
  }, [open]);

  useEffect(() => {
    if (open) return;
    setEmail("");
    setSubscription("");
    setDeviceLimit(1);
    setUnlimitedDevices(false);
    setExpiryAmount(1);
    setExpiryUnit("days");
    setFreezeExpiryUntilFirstActivation(false);
    setDisableUserPanelAccess(false);
    setNote("");
    setLicenseKey("");
    setKeyPrefix(DEFAULT_LICENSE_KEY_FORMAT.prefix);
    setSegmentCount(DEFAULT_LICENSE_KEY_FORMAT.segmentCount);
    setSegmentLength(DEFAULT_LICENSE_KEY_FORMAT.segmentLength);
    setKeySeparator(DEFAULT_LICENSE_KEY_FORMAT.separator);
    setKeyUppercase(DEFAULT_LICENSE_KEY_FORMAT.uppercase);
    setSubmitting(false);
    setError(null);
  }, [open]);

  useEffect(() => {
    const onK = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !submitting) onClose();
    };
    window.addEventListener("keydown", onK);
    return () => window.removeEventListener("keydown", onK);
  }, [open, onClose, submitting]);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (!subscription) {
        setError("Select a subscription.");
        return;
      }
      const limit = unlimitedDevices ? -1 : Math.max(1, Math.floor(deviceLimit) || 1);

      setSubmitting(true);
      try {
        const res = await fetch("/api/licenses", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            explicitKey: licenseKey.trim() ? licenseKey.trim() : null,
            keyFormat: {
              prefix: keyPrefix.trim() || DEFAULT_LICENSE_KEY_FORMAT.prefix,
              segmentCount: Math.max(1, Math.min(16, Math.floor(segmentCount) || 1)),
              segmentLength: Math.max(2, Math.min(12, Math.floor(segmentLength) || 4)),
              separator: keySeparator,
              uppercase: keyUppercase,
            },
            email: email.trim() ? email.trim() : null,
            subscription,
            deviceLimit: limit,
            unlimitedDevices,
            expiryAmount,
            expiryUnit,
            freezeExpiryUntilFirstActivation,
            disableUserPanelAccess,
            note: note.trim() || null,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          throw new Error(data.error ?? "Could not create the license.");
        }
        await Promise.resolve(onCreated?.());
        onClose();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not create the license.";
        setError(msg);
      } finally {
        setSubmitting(false);
      }
    },
    [
      subscription,
      licenseKey,
      keyPrefix,
      segmentCount,
      segmentLength,
      keySeparator,
      keyUppercase,
      email,
      unlimitedDevices,
      deviceLimit,
      expiryAmount,
      expiryUnit,
      freezeExpiryUntilFirstActivation,
      disableUserPanelAccess,
      note,
      onCreated,
      onClose,
    ],
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/65 px-4 pb-10 pt-20 backdrop-blur-sm sm:pt-24"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={`${formId}-title`}
        className={cx(
          "my-4 w-full max-w-md rounded-2xl border border-[#30363D] bg-[#0d1117] shadow-2xl",
          "shadow-[0_0_48px_-12px_rgba(56,189,248,0.2)]",
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="max-h-[min(90vh,720px)] overflow-y-auto overscroll-contain p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id={`${formId}-title`} className="text-xl font-semibold text-[#38BDF8]">
                Create License
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-white/50">
                Add notes to help you remember who this license belongs to
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg p-1 text-white/45 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              aria-label="Close"
            >
              <IconX className="size-5" />
            </button>
          </div>

          <form onSubmit={submit} className="mt-6 flex flex-col gap-3.5">
            <label>
              <span className={labelClass}>Email (optional)</span>
              <input
                type="email"
                className={fieldClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                autoComplete="off"
              />
            </label>

            <label>
              <span className={labelClass}>
                Subscription <span className="text-rose-400/90">*</span>
              </span>
              <select
                required
                className={cx(fieldClass, "cursor-pointer [&>option]:bg-[#161B22]")}
                value={subscription}
                onChange={(e) => setSubscription(e.target.value)}
              >
                <option value="">Select Subscription</option>
                <option value="Default">Default</option>
                <option value="Premium">Premium</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </label>

            <div>
              <span className={labelClass}>Device Limit</span>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  min={1}
                  disabled={unlimitedDevices}
                  className={cx(fieldClass, "max-w-[100px]", unlimitedDevices && "opacity-45")}
                  value={unlimitedDevices ? 1 : deviceLimit}
                  onChange={(e) => setDeviceLimit(Number(e.target.value))}
                />
                <label className="flex cursor-pointer items-center gap-2 text-sm text-white/70">
                  <input
                    type="checkbox"
                    className={checkboxClass}
                    checked={unlimitedDevices}
                    onChange={(e) => setUnlimitedDevices(e.target.checked)}
                  />
                  Unlimited
                </label>
              </div>
            </div>

            <div>
              <span className={labelClass}>Expiry Settings</span>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  min={0}
                  className={cx(fieldClass, "max-w-[100px]")}
                  value={expiryAmount}
                  onChange={(e) => setExpiryAmount(Number(e.target.value))}
                />
                <select
                  className={cx(fieldClass, "min-w-[130px] flex-1 cursor-pointer sm:max-w-[200px]")}
                  value={expiryUnit}
                  onChange={(e) => setExpiryUnit(e.target.value as typeof expiryUnit)}
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg border border-[#30363D]/80 bg-[#161B22]/50 p-3">
              <label className="flex cursor-pointer gap-2.5">
                <input
                  type="checkbox"
                  className={cx(checkboxClass, "mt-0.5")}
                  checked={freezeExpiryUntilFirstActivation}
                  onChange={(e) => setFreezeExpiryUntilFirstActivation(e.target.checked)}
                />
                <span>
                  <span className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-white/85">
                    Freeze expiry until first activation
                    <span className="rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      New
                    </span>
                  </span>
                  <span className={subtextClass}>
                    Expiry date will only start counting when the license is first used/activated
                  </span>
                </span>
              </label>
            </div>

            <div className="rounded-lg border border-[#30363D]/80 bg-[#161B22]/50 p-3">
              <label className="flex cursor-pointer gap-2.5">
                <input
                  type="checkbox"
                  className={cx(checkboxClass, "mt-0.5")}
                  checked={disableUserPanelAccess}
                  onChange={(e) => setDisableUserPanelAccess(e.target.checked)}
                />
                <span>
                  <span className="text-[13px] font-medium text-white/85">Disable User Panel Access</span>
                  <span className={subtextClass}>
                    Prevents users with this license from accessing the user panel
                  </span>
                </span>
              </label>
            </div>

            <label>
              <span className={labelClass}>Notes</span>
              <textarea
                className={cx(fieldClass, "min-h-[72px]")}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Who is this license for?"
                rows={3}
              />
            </label>

            <div className="rounded-lg border border-[#30363D]/80 bg-[#0d1117]/60 p-3">
              <p className={labelClass}>Key format (when license key below is empty)</p>
              <p className="mb-3 text-[11px] leading-snug text-white/40">
                When the license key field is empty, the server generates a cryptographically strong key with this
                shape (prefix and segments).
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <label className="col-span-2 sm:col-span-1">
                  <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-white/40">
                    Prefix
                  </span>
                  <input
                    className={fieldClass}
                    value={keyPrefix}
                    onChange={(e) => setKeyPrefix(e.target.value)}
                    placeholder="FFP"
                  />
                </label>
                <label>
                  <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-white/40">
                    Segments
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    className={fieldClass}
                    value={segmentCount}
                    onChange={(e) => setSegmentCount(Number(e.target.value))}
                  />
                </label>
                <label>
                  <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-white/40">
                    Length
                  </span>
                  <input
                    type="number"
                    min={2}
                    max={12}
                    className={fieldClass}
                    value={segmentLength}
                    onChange={(e) => setSegmentLength(Number(e.target.value))}
                  />
                </label>
                <label>
                  <span className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-white/40">
                    Sep.
                  </span>
                  <input
                    className={fieldClass}
                    value={keySeparator}
                    onChange={(e) => setKeySeparator(e.target.value)}
                    placeholder="-"
                    maxLength={3}
                  />
                </label>
              </div>
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-white/65">
                <input
                  type="checkbox"
                  className={checkboxClass}
                  checked={keyUppercase}
                  onChange={(e) => setKeyUppercase(e.target.checked)}
                />
                Uppercase segments
              </label>
            </div>

            <label>
              <span className={labelClass}>License key (optional)</span>
              <textarea
                className={cx(fieldClass, "min-h-[88px] font-mono text-xs")}
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                placeholder="Leave empty to generate on the server, or paste your own key…"
                spellCheck={false}
                autoComplete="off"
              />
              <span className={subtextClass}>
                If provided, it is stored as-is (normalized). Otherwise the server generates a unique key.
              </span>
            </label>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full rounded-lg bg-[#38BDF8] py-3 text-sm font-semibold text-[#0a0e17] shadow-[0_0_28px_-8px_rgba(56,189,248,0.55)] transition hover:bg-[#7dd3fc] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? "Creating license…" : "Add 1 License"}
            </button>
          </form>
        </div>

        <div className="border-t border-[#30363D] px-6 pb-5 pt-4 sm:px-7">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-[#30363D] bg-[#161B22] px-4 py-2 text-sm font-medium text-white/85 hover:bg-[#21262d] disabled:opacity-45"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
