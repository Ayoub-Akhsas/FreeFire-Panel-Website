"use client";

import Link from "next/link";
import Image from "next/image";
import { BRAND_LOGO_ALT, brandLogoSrc } from "@/lib/brand";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LoginModal } from "@/components/auth/LoginModal";
import { RegisterModal } from "@/components/auth/RegisterModal";
import { UserMenu } from "@/components/auth/UserMenu";
import { NotificationsBell } from "@/components/notifications/NotificationsBell";
import { AUTH_REQUEST_LOGIN_EVENT } from "@/components/auth/authEvents";
import { useDownloadCenter } from "@/components/downloads/DownloadCenterContext";

const nav = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Terms", href: "/terms" },
  { label: "Support", href: "/support" },
];

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function IconMenu(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function IconClose(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconDownload(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
    </svg>
  );
}

type AuthModalView = "none" | "login" | "register";

export function TopNav() {
  const pathname = usePathname();
  const [authModal, setAuthModal] = useState<AuthModalView>("none");
  const [mobileOpen, setMobileOpen] = useState(false);
  const downloads = useDownloadCenter();

  const openLogin = useCallback(() => setAuthModal("login"), []);
  const closeAuthModals = useCallback(() => setAuthModal("none"), []);
  const openRegisterFromLogin = useCallback(() => setAuthModal("register"), []);
  const openLoginFromRegister = useCallback(() => setAuthModal("login"), []);

  useEffect(() => {
    const onRequestLogin = () => openLogin();
    window.addEventListener(AUTH_REQUEST_LOGIN_EVENT, onRequestLogin);
    return () => window.removeEventListener(AUTH_REQUEST_LOGIN_EVENT, onRequestLogin);
  }, [openLogin]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMobileOpen(false));
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [mobileOpen]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          className={cx(
            "pointer-events-auto mx-auto flex w-full max-w-6xl items-center justify-between",
            "rounded-2xl px-4 py-3 sm:px-6 sm:py-3.5",
            "bg-[#050505]/40 ring-1 ring-white/[0.08]",
            "backdrop-blur-md supports-[backdrop-filter]:bg-[#050505]/30",
            "shadow-[0_8px_40px_-12px_rgba(0,0,0,0.7),0_0_80px_-30px_rgba(14,107,54,0.12)]",
            "transition-colors duration-300",
          )}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex shrink-0 items-center gap-2 text-white"
            aria-label="Go to homepage"
          >
            <span className="relative block size-10 sm:size-12">
              <Image
                src={brandLogoSrc}
                alt={BRAND_LOGO_ALT}
                fill
                priority
                className="object-contain"
                sizes="48px"
              />
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden items-center gap-0.5 md:flex"
            aria-label="Main"
          >
            {nav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    "group relative px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-200",
                    active ? "text-white" : "text-white/55 hover:text-white",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                  {/* Active / hover indicator line */}
                  <span
                    className={cx(
                      "absolute inset-x-2 -bottom-1.5 h-[2px] rounded-full transition-all duration-300",
                      active
                        ? "bg-[#0e6b36] shadow-[0_0_8px_rgba(14,107,54,0.6)]"
                        : "scale-x-0 bg-white/40 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <NotificationsBell />
              <UserMenu onOpenLogin={openLogin} onAuthenticated={closeAuthModals} />
            </div>
            <button
              type="button"
              onClick={() => downloads.open()}
              className="hidden sm:inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#0e6b36] px-4 text-sm font-medium text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.65)] transition hover:bg-[#14b34d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <IconDownload className="size-4" />
              Download
            </button>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className={cx(
                "inline-flex size-10 items-center justify-center rounded-xl md:hidden",
                "text-white/70 transition hover:bg-white/10 hover:text-white",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60",
              )}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <IconClose className="size-5" />
              ) : (
                <IconMenu className="size-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        className={cx(
          "fixed inset-0 z-[49] md:hidden",
          "transition-all duration-300 ease-out",
          mobileOpen
            ? "pointer-events-auto visible opacity-100"
            : "pointer-events-none invisible opacity-0",
        )}
      >
        {/* Backdrop */}
        <button
          type="button"
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />

        {/* Panel */}
        <div
          className={cx(
            "absolute inset-x-3 top-[76px] sm:inset-x-5 sm:top-[84px]",
            "flex flex-col overflow-hidden rounded-2xl",
            "bg-[#0a0f18]/95 ring-1 ring-white/[0.08] backdrop-blur-xl",
            "shadow-[0_20px_60px_-16px_rgba(0,0,0,0.9),0_0_80px_-30px_rgba(14,107,54,0.15)]",
            "transition-all duration-300 ease-out",
            mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0",
          )}
        >
          <nav className="flex flex-col px-2 py-3" aria-label="Mobile">
            {nav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cx(
                    "relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors",
                    active
                      ? "bg-[#0e6b36]/10 text-white"
                      : "text-white/65 hover:bg-white/[0.04] hover:text-white",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {active ? (
                    <span className="absolute left-1.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-[#0e6b36] shadow-[0_0_8px_rgba(14,107,54,0.5)]" />
                  ) : null}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.06] px-4 py-4">
            <button
              type="button"
              onClick={() => downloads.open()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0e6b36] px-6 text-sm font-medium text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.65)] transition hover:bg-[#14b34d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <IconDownload className="size-4" />
              Download
            </button>
          </div>
        </div>
      </div>

      <LoginModal
        open={authModal === "login"}
        onClose={closeAuthModals}
        onOpenRegister={openRegisterFromLogin}
      />
      <RegisterModal
        open={authModal === "register"}
        onClose={closeAuthModals}
        onSwitchToLogin={openLoginFromRegister}
      />
    </>
  );
}
