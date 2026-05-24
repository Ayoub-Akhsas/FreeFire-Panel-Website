import type { ReactNode } from "react";
import { AmbientGlowOrb } from "@/components/home/AmbientGlowOrb";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type LandingPageAmbientProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Full landing-page ambient canvas. Base color is #050505 on UnifiedPageBackground;
 * this layer only adds localized emerald radial glows across Hero → Reviews.
 */
export function LandingPageAmbient({ children, className }: LandingPageAmbientProps) {
  return (
    <div className={cx("relative isolate overflow-hidden bg-transparent", className)}>
      {/* ── Hero: headline + logo zone ── */}
      <AmbientGlowOrb className="top-0 left-0 h-[60rem] w-[60rem] -translate-x-1/4 -translate-y-1/4 bg-emerald-500/15 blur-[160px]" />
      <AmbientGlowOrb className="top-[6%] right-0 h-[48rem] w-[48rem] translate-x-1/4 bg-emerald-600/10 blur-[150px]" />

      {/* ── Hero bottom / stats bridge ── */}
      <AmbientGlowOrb className="top-[18%] left-1/2 h-[44rem] w-[64rem] -translate-x-1/2 -translate-y-1/2 bg-emerald-500/8 blur-[140px]" />

      {/* ── Trending Now / pricing cards ── */}
      <AmbientGlowOrb className="top-[30%] right-0 h-[58rem] w-[58rem] translate-x-1/4 -translate-y-1/4 bg-emerald-500/15 blur-[160px]" />
      <AmbientGlowOrb className="top-[36%] left-0 h-[40rem] w-[40rem] -translate-x-1/5 bg-emerald-500/8 blur-[130px]" />

      {/* ── Trending → Panel Preview seam ── */}
      <AmbientGlowOrb className="top-[46%] left-1/2 h-[58rem] w-[76rem] -translate-x-1/2 -translate-y-1/2 bg-emerald-500/12 blur-[180px]" />
      <AmbientGlowOrb className="top-[40%] left-1/2 h-[38rem] w-full max-w-5xl -translate-x-1/2 bg-emerald-600/5 blur-[120px]" />

      {/* ── Panel Preview ── */}
      <AmbientGlowOrb className="top-[54%] left-0 h-[50rem] w-[50rem] -translate-x-1/4 bg-emerald-500/10 blur-[140px]" />
      <AmbientGlowOrb className="top-[58%] right-[10%] h-[42rem] w-[42rem] translate-x-1/4 bg-emerald-600/8 blur-[150px]" />

      {/* ── Features info ── */}
      <AmbientGlowOrb className="top-[68%] right-0 h-[46rem] w-[46rem] translate-x-1/5 bg-emerald-500/10 blur-[150px]" />

      {/* ── Why choose ── */}
      <AmbientGlowOrb className="top-[78%] left-1/2 h-[52rem] w-[68rem] -translate-x-1/2 -translate-y-1/4 bg-emerald-500/10 blur-[160px]" />
      <AmbientGlowOrb className="top-[82%] left-0 h-[38rem] w-[38rem] -translate-x-1/4 bg-emerald-600/8 blur-[130px]" />

      {/* ── Reviews + footer ── */}
      <AmbientGlowOrb className="top-[88%] left-1/2 h-[48rem] w-[64rem] -translate-x-1/2 bg-emerald-500/8 blur-[160px]" />
      <AmbientGlowOrb className="top-[94%] left-1/2 h-[40rem] w-[60rem] -translate-x-1/2 bg-emerald-600/6 blur-[150px]" />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
