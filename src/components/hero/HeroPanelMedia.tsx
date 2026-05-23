"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { HERO_LCP_POSTER_SRC, HERO_PANEL_GIF_SRC } from "@/lib/performance";

/**
 * LCP: lightweight static poster loads immediately with priority.
 * The ~18MB GIF is deferred until the browser is idle (does not block FCP/LCP).
 */
export function HeroPanelMedia() {
  const [showGif, setShowGif] = useState(false);

  useEffect(() => {
    const enableGif = () => setShowGif(true);

    const scheduleIdle = window.requestIdleCallback?.bind(window);
    if (scheduleIdle) {
      const id = scheduleIdle(enableGif, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(enableGif, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#060A14] ring-1 ring-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] sm:aspect-[4/3]">
      <Image
        src={HERO_LCP_POSTER_SRC}
        alt="Prime Storm panel preview"
        fill
        priority
        fetchPriority="high"
        sizes="(max-width: 1024px) 90vw, 50vw"
        className="object-cover object-[62%_22%]"
      />
      {showGif ? (
        <Image
          src={HERO_PANEL_GIF_SRC}
          alt=""
          fill
          unoptimized
          loading="lazy"
          sizes="(max-width: 1024px) 90vw, 50vw"
          className="object-cover"
          aria-hidden
        />
      ) : null}
    </div>
  );
}
