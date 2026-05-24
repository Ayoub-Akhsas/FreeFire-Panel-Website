import type { ReactNode } from "react";
import { AmbientGlowOrb } from "@/components/home/AmbientGlowOrb";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

/** Shared glass panel — matches landing page cards. */
export const glassCard = cx(
  "rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
);

type PageAmbientShellProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Inner pages canvas: #050505 base + emerald ambient orbs.
 * Sections inside should use bg-transparent; cards use `glassCard`.
 */
export function PageAmbientShell({ children, className }: PageAmbientShellProps) {
  return (
    <main
      className={cx(
        "relative isolate min-h-screen overflow-x-hidden bg-[#050505] text-white",
        className,
      )}
    >
      <UnifiedPageBackground />

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
        <AmbientGlowOrb className="top-0 left-0 h-[52rem] w-[52rem] -translate-x-1/4 -translate-y-1/4 bg-emerald-500/12 blur-[160px]" />
        <AmbientGlowOrb className="top-[8%] right-0 h-[44rem] w-[44rem] translate-x-1/4 bg-emerald-600/10 blur-[150px]" />
        <AmbientGlowOrb className="top-[40%] left-1/2 h-[50rem] w-[68rem] -translate-x-1/2 bg-emerald-500/8 blur-[160px]" />
        <AmbientGlowOrb className="bottom-0 right-0 h-[38rem] w-[38rem] translate-x-1/4 translate-y-1/4 bg-emerald-500/6 blur-[140px]" />
      </div>

      <div className="relative z-10 bg-transparent">{children}</div>
    </main>
  );
}
