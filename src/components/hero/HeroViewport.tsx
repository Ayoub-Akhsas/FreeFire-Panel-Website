"use client";

import Image from "next/image";
import type { ReactNode } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type HeroViewportProps = {
  backgroundImageSrc?: string;
  children: ReactNode;
};

/** Shared full-viewport shell: hero gradient/bg flows behind hero content + counters. */
export function HeroViewport({ backgroundImageSrc, children }: HeroViewportProps) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#02050a]">
        {backgroundImageSrc ? (
          <Image
            src={backgroundImageSrc}
            alt=""
            fill
            priority
            unoptimized
            className="object-cover object-[62%_22%] opacity-[0.15] mix-blend-screen"
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-b from-[#050914]/80 via-[#02050a]/95 to-[#02050a]" />

        <div
          className={cx(
            "absolute left-[15%] top-[10%] h-[50rem] w-[50rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[180px] opacity-20",
            "bg-[#0e6b36]",
          )}
          aria-hidden
        />
        <div
          className={cx(
            "absolute right-[10%] bottom-[10%] h-[40rem] w-[40rem] translate-x-1/2 translate-y-1/2 rounded-full blur-[160px] opacity-15",
            "bg-blue-600/50",
          )}
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col pb-8 sm:pb-10">
        <div className="flex flex-1 flex-col justify-between gap-10 py-4 sm:gap-12 sm:py-6 lg:gap-14 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
