"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AuthModalBranding } from "@/components/auth/AuthModalBranding";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { notifyAuthChanged } from "@/components/auth/authEvents";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
  /** Called after successful registration (before redirect). Use to clear parent state without running `onClose` — e.g. TopNav uses `onClose`; `/register` page uses this to avoid `onClose` navigating home before the post-auth redirect. */
  onRegistered?: () => void;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function IconEye(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
      />
    </svg>
  );
}

export function RegisterModal({
  open,
  onClose,
  onSwitchToLogin,
  onRegistered,
}: RegisterModalProps) {
  const router = useRouter();
  const titleId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useIsClient();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    let focusId = 0;
    const id = requestAnimationFrame(() => {
      setError(null);
      focusId = requestAnimationFrame(() => emailRef.current?.focus());
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(focusId);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      requestAnimationFrame(() => {
        setEmail("");
        setUsername("");
        setPassword("");
        setRepeatPassword("");
        setError(null);
        setShowPassword(false);
        setShowRepeat(false);
      });
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== repeatPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, password }),
      });

      let payload: { error?: string; message?: string } = {};
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) {
        payload = (await res.json().catch(() => ({}))) as typeof payload;
      }

      if (!res.ok) {
        const msg =
          (typeof payload.error === "string" && payload.error) ||
          (typeof payload.message === "string" && payload.message) ||
          `Registration failed (HTTP ${res.status})`;
        setError(msg);
        setLoading(false);
        return;
      }

      setLoading(false);
      notifyAuthChanged();
      (onRegistered ?? onClose)();
      queueMicrotask(() => {
        router.push("/");
        router.refresh();
      });
    } catch {
      setError("Network error — check your connection and try again.");
      setLoading(false);
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex min-h-0 items-center justify-center overflow-y-auto p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        aria-label="Close registration"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          "relative z-10 flex w-full max-w-[920px] flex-col overflow-hidden rounded-3xl",
          "shadow-[0_25px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15",
          "md:max-h-[min(90vh,720px)] md:flex-row",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <AuthModalBranding
          onClose={onClose}
          footerText="Create your Prime Storm account — one place for orders, keys, and support."
        />

        <div className="flex max-h-[min(90vh,720px)] flex-1 flex-col justify-start overflow-y-auto bg-[#070b14]/95 px-6 py-8 backdrop-blur-xl sm:px-10 sm:py-10">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight text-white sm:text-[1.65rem]">
            Create account
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            Join with your email and a unique username. You’ll be signed in automatically.
          </p>

          <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {error ? (
              <p
                className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-white/55">
                Gmail / Email
              </label>
              <input
                ref={emailRef}
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cx(
                  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white",
                  "placeholder:text-white/35 outline-none transition",
                  "focus:border-[#1a8f4a]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#0e6b36]/35",
                )}
                placeholder="you@gmail.com"
              />
            </div>

            <div>
              <label htmlFor="reg-username" className="mb-1.5 block text-xs font-medium text-white/55">
                Username
              </label>
              <input
                id="reg-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                minLength={2}
                maxLength={32}
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))}
                className={cx(
                  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white",
                  "placeholder:text-white/35 outline-none transition",
                  "focus:border-[#1a8f4a]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#0e6b36]/35",
                )}
                placeholder="cool_player_99"
              />
              <p className="mt-1 text-xs text-white/40">Letters, numbers, and underscores only.</p>
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-white/55">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cx(
                    "w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-4 pr-12 text-sm text-white",
                    "placeholder:text-white/35 outline-none transition",
                    "focus:border-[#1a8f4a]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#0e6b36]/35",
                  )}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white/45 transition hover:bg-white/5 hover:text-white/80"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <IconEyeOff className="size-5" /> : <IconEye className="size-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-repeat" className="mb-1.5 block text-xs font-medium text-white/55">
                Repeat password
              </label>
              <div className="relative">
                <input
                  id="reg-repeat"
                  name="repeatPassword"
                  type={showRepeat ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  className={cx(
                    "w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-4 pr-12 text-sm text-white",
                    "placeholder:text-white/35 outline-none transition",
                    "focus:border-[#1a8f4a]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#0e6b36]/35",
                  )}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white/45 transition hover:bg-white/5 hover:text-white/80"
                  onClick={() => setShowRepeat((v) => !v)}
                  aria-label={showRepeat ? "Hide repeat password" : "Show repeat password"}
                >
                  {showRepeat ? <IconEyeOff className="size-5" /> : <IconEye className="size-5" />}
                </button>
              </div>
            </div>

            <div className="mt-2 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-center text-sm text-white/55 sm:text-left">
                Already have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-[#b8f0d0] transition hover:text-white"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onClose();
                    onSwitchToLogin();
                  }}
                >
                  Sign in
                </button>
              </p>
              <button
                type="submit"
                disabled={loading}
                className={cx(
                  "inline-flex w-full items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold text-white transition sm:w-auto",
                  "bg-[#0e6b36] shadow-[0_10px_30px_-12px_rgba(14,107,54,0.75)] hover:bg-[#14b34d]",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                {loading ? "Creating account…" : "Create account"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
