"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LoginModal } from "@/components/auth/LoginModal";
import { Button } from "@/components/ui/Button";

const nav = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Status", href: "/status" },
  { label: "Support", href: "/support" },
];

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TopNav() {
  const pathname = usePathname();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#050913]/80 backdrop-blur-md supports-[backdrop-filter]:bg-[#050913]/65">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="pointer-events-auto inline-flex items-center gap-2 text-white"
          aria-label="Go to homepage"
        >
          <span className="relative block size-14 sm:size-16">
            <Image
              src="/logo.png"
              alt="Prime Storm"
              fill
              priority
              className="object-contain"
              sizes="64px"
            />
          </span>
        </Link>

        <nav
          className="pointer-events-auto hidden items-center gap-1 rounded-full bg-white/5 px-2 py-2 ring-1 ring-white/10 backdrop-blur md:flex"
          aria-label="Main"
        >
          {nav.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  "rounded-full px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-white/10 text-white ring-1 ring-white/15"
                    : "text-white/75 hover:text-white",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className={cx(
              "inline-flex h-9 items-center justify-center rounded-full border-0 px-4 py-0 text-sm font-medium leading-none transition",
              "bg-transparent text-white/80 hover:bg-white/5 hover:text-white",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
            )}
          >
            Sign in
          </button>
          <Button href="/panel" variant="primary" size="sm">
            Customer Panel
          </Button>
        </div>
      </div>
    </header>

    <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}

