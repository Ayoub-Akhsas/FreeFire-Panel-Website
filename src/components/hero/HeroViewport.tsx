"use client";

import Image from "next/image";
import type { ReactNode } from "react";

type HeroViewportProps = {
  backgroundImageSrc?: string;
  children: ReactNode;
};

/** Full-viewport hero shell — transparent; page-level ambient glows provide lighting. */
export function HeroViewport({ backgroundImageSrc, children }: HeroViewportProps) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-transparent">
      {backgroundImageSrc ? (
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
          <Image
            src={backgroundImageSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[62%_22%] opacity-[0.08] mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050505]/60" />
        </div>
      ) : null}

      <div className="relative z-10 flex flex-1 flex-col pb-8 sm:pb-10">
        <div className="flex flex-1 flex-col justify-between gap-10 py-4 sm:gap-12 sm:py-6 lg:gap-14 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
