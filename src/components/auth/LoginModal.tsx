"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
};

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

export function LoginModal({ open, onClose }: LoginModalProps) {
  const router = useRouter();
  const titleId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heroBgOk, setHeroBgOk] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setEmail("");
      setPassword("");
      setError(null);
      setShowPassword(false);
      return;
    }
    setError(null);
    const id = requestAnimationFrame(() => emailRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Sign in failed");
        return;
      }
      onClose();
      router.push("/panel");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex min-h-0 items-center justify-center overflow-y-auto p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        aria-label="Close login"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          "relative z-10 flex w-full max-w-[920px] flex-col overflow-hidden rounded-3xl",
          "shadow-[0_25px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15",
          "md:max-h-[min(90vh,640px)] md:flex-row",
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left — branding */}
        <aside
          className={cx(
            "relative min-h-[220px] shrink-0 md:min-h-0 md:w-[44%]",
            "bg-[#050913]",
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a0528] via-[#050913] to-[#0a1628]" />
          <div className="absolute inset-0 bg-[radial-gradient(520px_circle_at_40%_35%,rgba(160,32,240,0.45),transparent_65%),radial-gradient(420px_circle_at_80%_75%,rgba(217,70,239,0.2),transparent_60%)]" />
          <div
            className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:48px_48px]"
            aria-hidden
          />

          {heroBgOk ? (
            <div className="absolute inset-0 opacity-90">
              <Image
                src="/hero-bg.jpg"
                alt=""
                fill
                className="object-cover object-[62%_30%]"
                sizes="(max-width:768px) 100vw,400px"
                unoptimized
                onError={() => setHeroBgOk(false)}
              />
            </div>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050913] via-[#050913]/50 to-transparent md:bg-gradient-to-r" />

          <div className="relative z-[1] flex min-h-[220px] flex-col justify-between p-6 md:min-h-full md:p-8">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 opacity-90 transition hover:opacity-100"
              onClick={onClose}
            >
              <span className="relative block size-12 md:size-14">
                <Image src="/logo.png" alt="Prime Storm" fill className="object-contain" sizes="56px" />
              </span>
            </Link>
            <p className="mt-8 max-w-[260px] text-sm leading-relaxed text-white/85 md:mt-auto">
              Secure access to your panel, orders, and downloads — instant delivery, 24/7.
            </p>
          </div>
        </aside>

        {/* Right — form */}
        <div className="flex flex-1 flex-col justify-center bg-[#070b14]/95 px-6 py-8 backdrop-blur-xl sm:px-10 sm:py-10">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight text-white sm:text-[1.65rem]">
            Welcome back!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            Sign in to manage licenses, track orders, and download your products.
          </p>

          <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            {error ? (
              <p
                className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-white/55">
                Email
              </label>
              <input
                ref={emailRef}
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cx(
                  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white",
                  "placeholder:text-white/35 outline-none ring-0 transition",
                  "focus:border-[#a855f7]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#a020f0]/35",
                )}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-white/55">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cx(
                    "w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-4 pr-12 text-sm text-white",
                    "placeholder:text-white/35 outline-none transition",
                    "focus:border-[#a855f7]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#a020f0]/35",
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

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-white/65 select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="size-4 rounded border-white/20 bg-white/5 text-[#a020f0] focus:ring-[#a020f0]/50"
                />
                Remember me
              </label>
              <Link
                href="/support"
                className="text-[#d8b4fe] underline-offset-2 hover:underline"
                onClick={onClose}
              >
                Forgot password?
              </Link>
            </div>

            <div className="mt-2 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-center text-sm text-white/55 sm:text-left">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-[#e9d5ff] transition hover:text-white"
                  onClick={onClose}
                >
                  Register
                </Link>
              </p>
              <button
                type="submit"
                disabled={loading}
                className={cx(
                  "inline-flex w-full items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold text-white transition sm:w-auto",
                  "bg-[#a020f0] shadow-[0_10px_30px_-12px_rgba(160,32,240,0.75)] hover:bg-[#b04cff]",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
