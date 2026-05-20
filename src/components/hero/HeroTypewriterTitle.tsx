"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const HIGHLIGHT_GRADIENT_CLASSES = cx(
  "inline-block bg-clip-text font-bold text-transparent",
  "bg-[length:200%_100%]",
  "bg-[linear-gradient(90deg,#1a8f4a_0%,#2dd474_18%,#b8f0d0_36%,#0e6b36_54%,#8fd4a8_72%,#e8f8ee_88%,#1a8f4a_100%)]",
  "[animation:hero-highlight-shimmer_7s_linear_infinite]",
);

type HeroTypewriterTitleProps = {
  title: string;
  /** Shown in full immediately (white), before the animated phrase — e.g. `"& "` */
  highlightPrefix?: string;
  /** Only this substring is typed letter-by-letter (gradient) */
  highlightTypewriter: string;
  className?: string;
};

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

export function HeroTypewriterTitle({
  title,
  highlightPrefix = "",
  highlightTypewriter,
  className,
}: HeroTypewriterTitleProps) {
  const fullHeadline = useMemo(
    () => `${title} ${highlightPrefix}${highlightTypewriter}`,
    [title, highlightPrefix, highlightTypewriter],
  );

  const staticWhite = useMemo(
    () => `${title} ${highlightPrefix}`,
    [title, highlightPrefix],
  );

  const reducedMotion = usePrefersReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    const TYPING_MS = 55;
    const PAUSE_END_MS = 2200;
    const PAUSE_RESTART_MS = 450;
    const START_DELAY_MS = 400;

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;
    const iRef = { current: 0 };

    const scheduleNext = () => {
      if (cancelled) return;
      if (iRef.current < highlightTypewriter.length) {
        iRef.current += 1;
        setCount(iRef.current);
        timeout = setTimeout(scheduleNext, TYPING_MS);
      } else {
        timeout = setTimeout(() => {
          if (cancelled) return;
          iRef.current = 0;
          setCount(0);
          timeout = setTimeout(scheduleNext, PAUSE_RESTART_MS);
        }, PAUSE_END_MS);
      }
    };

    // Reset the typed count when animation restarts (avoid sync setState in effect body).
    timeout = setTimeout(() => {
      if (cancelled) return;
      iRef.current = 0;
      setCount(0);
      timeout = setTimeout(scheduleNext, START_DELAY_MS);
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [highlightTypewriter, reducedMotion]);

  const visibleCount = reducedMotion ? highlightTypewriter.length : count;
  const gradPart = highlightTypewriter.slice(0, visibleCount);
  const showCaret =
    !reducedMotion && visibleCount < highlightTypewriter.length;

  return (
    <h1 className={className} aria-label={fullHeadline}>
      <span className="text-white/90">{staticWhite}</span>
      {gradPart ? (
        <span className={HIGHLIGHT_GRADIENT_CLASSES}>{gradPart}</span>
      ) : null}
      {showCaret ? (
        <span
          className="text-white/90 [animation:hero-caret-blink_1s_step-end_infinite]"
          aria-hidden="true"
        >
          |
        </span>
      ) : null}
    </h1>
  );
}
