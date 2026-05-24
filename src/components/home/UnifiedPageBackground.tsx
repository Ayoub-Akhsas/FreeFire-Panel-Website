/** Solid landing canvas — all section glows live in LandingPageAmbient. */
export function UnifiedPageBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10 bg-[#050505]"
      aria-hidden="true"
    />
  );
}
