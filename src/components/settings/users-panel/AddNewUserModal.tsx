"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { fetchDefaultPanelLicenseKey } from "@/lib/authlyxLicenseStorage";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const labelClass = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50";
const subtextClass = "mt-0.5 text-[11px] leading-snug text-white/45";
const fieldClass =
  "w-full rounded-lg border border-white/15 bg-black/30 py-2 px-3 text-sm text-white placeholder:text-white/30 backdrop-blur-sm focus:border-[#a020f0]/50 focus:outline-none focus:ring-2 focus:ring-[#a020f0]/25";
const checkboxClass =
  "size-4 shrink-0 rounded border-white/20 bg-black/40 text-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/40";

export type NewPanelUserPayload = {
  username: string;
  subscription: string;
  email: string | null;
  deviceLimit: number;
  expiryDate: string | null;
  freezeExpiryUntilFirstLogin: boolean;
  panelAccessDisabled: boolean;
};

function computeExpiryIso(
  amount: number,
  unit: "days" | "weeks" | "months",
  freeze: boolean,
): string | null {
  if (freeze) return null;
  const d = new Date();
  const n = Math.max(0, Math.floor(amount)) || 0;
  if (unit === "days") d.setDate(d.getDate() + n);
  else if (unit === "weeks") d.setDate(d.getDate() + n * 7);
  else d.setMonth(d.getMonth() + n);
  return d.toISOString();
}

type Props = {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: NewPanelUserPayload) => void;
};

export function AddNewUserModal({ open, onClose, onAdd }: Props) {
  const formId = useId();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [subscription, setSubscription] = useState("Default");
  const [deviceLimit, setDeviceLimit] = useState(1);
  const [unlimitedDevices, setUnlimitedDevices] = useState(false);
  const [expiryAmount, setExpiryAmount] = useState(1);
  const [expiryUnit, setExpiryUnit] = useState<"days" | "weeks" | "months">("days");
  const [freezeExpiryUntilFirstLogin, setFreezeExpiryUntilFirstLogin] = useState(false);
  const [panelAccessDisabled, setPanelAccessDisabled] = useState(false);
  const [registerOnAuthlyx, setRegisterOnAuthlyx] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setUsername("");
      setPassword("");
      setEmail("");
      setSubscription("Default");
      setDeviceLimit(1);
      setUnlimitedDevices(false);
      setExpiryAmount(1);
      setExpiryUnit("days");
      setFreezeExpiryUntilFirstLogin(false);
      setPanelAccessDisabled(false);
      setRegisterOnAuthlyx(false);
      setSubmitting(false);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      const u = username.trim();
      if (!u) {
        setError("Username is required.");
        return;
      }
      if (!password) {
        setError("Password is required.");
        return;
      }
      if (registerOnAuthlyx) {
        const key = await fetchDefaultPanelLicenseKey();
        if (!key) {
          setError(
            "No default license key. Open Settings → Licenses, create a license in the database, and set one as Default.",
          );
          return;
        }
        setSubmitting(true);
        try {
          const res = await fetch("/api/authlyx/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              username: u,
              password,
              licenseKey: key,
              email: email.trim() ? email.trim() : null,
            }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            success?: boolean;
            message?: string;
            error?: string;
          };
          if (!res.ok || data.success === false) {
            setError(data.message ?? data.error ?? "AuthlyX registration failed.");
            setSubmitting(false);
            return;
          }
        } catch {
          setError("Could not reach the server for AuthlyX registration.");
          setSubmitting(false);
          return;
        }
        setSubmitting(false);
      }

      const limit = unlimitedDevices ? -1 : Math.max(1, Math.floor(deviceLimit) || 1);
      const expiryDate = computeExpiryIso(expiryAmount, expiryUnit, freezeExpiryUntilFirstLogin);
      onAdd({
        username: u,
        subscription,
        email: email.trim() ? email.trim() : null,
        deviceLimit: limit,
        expiryDate,
        freezeExpiryUntilFirstLogin,
        panelAccessDisabled,
      });
      onClose();
    },
    [
      username,
      password,
      email,
      registerOnAuthlyx,
      subscription,
      unlimitedDevices,
      deviceLimit,
      expiryAmount,
      expiryUnit,
      freezeExpiryUntilFirstLogin,
      panelAccessDisabled,
      onAdd,
      onClose,
    ],
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/55 px-4 pb-10 pt-24 backdrop-blur-md sm:px-6 sm:pb-12 sm:pt-28 md:pt-32"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={`${formId}-title`}
        className={cx(
          "my-4 flex max-h-[min(82vh,640px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a0f18]/80 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.75),0_0_60px_-20px_rgba(160,32,240,0.25)] backdrop-blur-2xl sm:my-6 sm:rounded-3xl",
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="shrink-0 px-6 pb-3 pt-5 sm:px-8 sm:pb-4 sm:pt-6">
          <h2 id={`${formId}-title`} className="m-0 text-lg font-semibold tracking-tight text-white sm:text-xl">
            Add New User
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-white/50 sm:text-sm">
            Create a panel account with subscription, device limits, and expiry. To also register the user on AuthlyX,
            save a license key on the Licenses page (sidebar), then enable the option below.
          </p>
        </header>

        <form id={`${formId}-form`} onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-4 sm:px-8 [scrollbar-gutter:stable]">
            <div className="flex flex-col gap-3">
              <label>
                <span className={labelClass}>
                  Username <span className="text-rose-400/90">*</span>
                </span>
                <input
                  className={fieldClass}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username..."
                  autoComplete="off"
                  autoFocus
                />
              </label>

              <label>
                <span className={labelClass}>
                  Password <span className="text-rose-400/90">*</span>
                </span>
                <input
                  className={fieldClass}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password..."
                  autoComplete="new-password"
                />
              </label>

              <label>
                <span className={labelClass}>Email (optional)</span>
                <input
                  className={fieldClass}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  autoComplete="off"
                />
              </label>

              <div className="rounded-lg border border-white/10 bg-black/20 p-3">
                <label className="flex cursor-pointer gap-2.5">
                  <input
                    type="checkbox"
                    className={cx(checkboxClass, "mt-0.5")}
                    checked={registerOnAuthlyx}
                    onChange={(e) => setRegisterOnAuthlyx(e.target.checked)}
                  />
                  <span>
                    <span className="text-[13px] font-medium text-white/85">Also register on AuthlyX</span>
                    <span className={subtextClass}>
                      Uses the license key saved on Settings → Licenses. The server runs Init → Register with the same username,
                      password, and email as above.
                    </span>
                  </span>
                </label>
              </div>

              <label>
                <span className={labelClass}>
                  Subscription <span className="text-rose-400/90">*</span>
                </span>
                <select
                  className={cx(
                    fieldClass,
                    "cursor-pointer appearance-none bg-black/30 pr-10 [&>option]:bg-[#141414]",
                  )}
                  value={subscription}
                  onChange={(e) => setSubscription(e.target.value)}
                >
                  <option value="Default">Default</option>
                  <option value="Premium">Premium</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </label>

              <div>
                <span className={labelClass}>Device Limit</span>
                <div className="flex flex-wrap items-center gap-3">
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
                <div className="flex flex-wrap items-center gap-3">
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

              <div className="rounded-lg border border-white/10 bg-black/20 p-3">
                <label className="flex cursor-pointer gap-2.5">
                  <input
                    type="checkbox"
                    className={cx(checkboxClass, "mt-0.5")}
                    checked={freezeExpiryUntilFirstLogin}
                    onChange={(e) => setFreezeExpiryUntilFirstLogin(e.target.checked)}
                  />
                  <span>
                    <span className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-white/85">
                      Freeze expiry until first login
                      <span className="rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        New
                      </span>
                    </span>
                    <span className={subtextClass}>
                      Expiry date will only start counting when the user logs in for the first time
                    </span>
                  </span>
                </label>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/20 p-3">
                <label className="flex cursor-pointer gap-2.5">
                  <input
                    type="checkbox"
                    className={cx(checkboxClass, "mt-0.5")}
                    checked={panelAccessDisabled}
                    onChange={(e) => setPanelAccessDisabled(e.target.checked)}
                  />
                  <span>
                    <span className="text-[13px] font-medium text-white/85">Disable User Panel Access</span>
                    <span className={subtextClass}>
                      Prevents this user from accessing the user panel with their username and password
                    </span>
                  </span>
                </label>
              </div>

              {error ? <p className="text-sm text-rose-300">{error}</p> : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#a020f0] py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#a020f0]/25 transition hover:bg-[#8b1bd4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Registering on AuthlyX…" : "Add User"}
              </button>
            </div>
          </div>
        </form>

        <div className="shrink-0 border-t border-white/10 px-6 pb-5 pt-4 sm:px-8">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-white/25 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
