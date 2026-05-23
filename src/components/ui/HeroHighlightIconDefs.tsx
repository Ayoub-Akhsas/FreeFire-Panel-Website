import { HERO_HIGHLIGHT_ICON_GRADIENT_ID } from "@/lib/heroHighlight";

/** SVG gradient defs for stat icons — matches hero highlight shimmer (7s). */
export function HeroHighlightIconDefs() {
  return (
    <svg aria-hidden className="absolute h-0 w-0 overflow-hidden" focusable="false">
      <defs>
        <linearGradient
          id={HERO_HIGHLIGHT_ICON_GRADIENT_ID}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="12"
          x2="48"
          y2="12"
        >
          <stop offset="0%" stopColor="#1a8f4a" />
          <stop offset="18%" stopColor="#2dd474" />
          <stop offset="36%" stopColor="#b8f0d0" />
          <stop offset="54%" stopColor="#0e6b36" />
          <stop offset="72%" stopColor="#8fd4a8" />
          <stop offset="88%" stopColor="#e8f8ee" />
          <stop offset="100%" stopColor="#1a8f4a" />
          <animate attributeName="x1" values="0;24;0" dur="7s" repeatCount="indefinite" />
          <animate attributeName="x2" values="24;48;24" dur="7s" repeatCount="indefinite" />
        </linearGradient>
      </defs>
    </svg>
  );
}
