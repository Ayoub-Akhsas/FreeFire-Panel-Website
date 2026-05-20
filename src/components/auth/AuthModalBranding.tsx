"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND_LOGO_ALT, brandLogoSrc } from "@/lib/brand";
import { useState } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type AuthModalBrandingProps = {
  onClose: () => void;
  footerText?: string;
};

export function AuthModalBranding({
  onClose,
  footerText = "Secure access to your panel, orders, and downloads — instant delivery, 24/7.",
}: AuthModalBrandingProps) {
  const [heroBgOk, setHeroBgOk] = useState(true);

  return (
    <aside
      className={cx(
        "relative min-h-[220px] shrink-0 md:min-h-0 md:w-[44%]",
        "bg-[#050913]",
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1f12] via-[#050913] to-[#061810]" />
      <div className="absolute inset-0 bg-[radial-gradient(520px_circle_at_40%_35%,rgba(14,107,54,0.45),transparent_65%),radial-gradient(420px_circle_at_80%_75%,rgba(26,143,74,0.2),transparent_60%)]" />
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
            <Image src={brandLogoSrc} alt={BRAND_LOGO_ALT} fill className="object-contain" sizes="56px" />
          </span>
        </Link>
        <p className="mt-8 max-w-[260px] text-sm leading-relaxed text-white/85 md:mt-auto">{footerText}</p>
      </div>
    </aside>
  );
}
