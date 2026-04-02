"use client";

import { useEffect, useMemo, useState } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const HIGHLIGHT_GRADIENT_CLASSES = cx(
  "inline-block bg-clip-text font-bold text-transparent",
  "bg-[length:200%_100%]",
  "bg-[linear-gradient(90deg,#a855f7_0%,#c084fc_18%,#e9d5ff_36%,#a020f0_54%,#d8b4fe_72%,#f5f3ff_88%,#a855f7_100%)]",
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

  const [count, setCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setCount(highlightTypewriter.length);
      return;
    }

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

    timeout = setTimeout(scheduleNext, START_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [highlightTypewriter, highlightTypewriter.length, reducedMotion]);

  const gradPart = highlightTypewriter.slice(0, count);
  const showCaret =
    !reducedMotion && count < highlightTypewriter.length;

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
