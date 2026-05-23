/** Gradient + shimmer animation shared by hero highlight text and stat counters. */
export const HERO_HIGHLIGHT_GRADIENT_CLASSES = [
  "inline-block bg-clip-text font-bold text-transparent",
  "bg-[length:200%_100%]",
  "bg-[linear-gradient(90deg,#1a8f4a_0%,#2dd474_18%,#b8f0d0_36%,#0e6b36_54%,#8fd4a8_72%,#e8f8ee_88%,#1a8f4a_100%)]",
  "[animation:hero-highlight-shimmer_7s_linear_infinite]",
].join(" ");

export const HERO_HIGHLIGHT_ICON_GRADIENT_ID = "hero-highlight-icon-gradient";

export const HERO_HIGHLIGHT_ICON_STROKE = `url(#${HERO_HIGHLIGHT_ICON_GRADIENT_ID})`;
