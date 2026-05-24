function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type AmbientGlowOrbProps = {
  className?: string;
};

/** Single radial ambient light — always non-interactive, z-0. */
export function AmbientGlowOrb({ className }: AmbientGlowOrbProps) {
  return (
    <div
      className={cx("pointer-events-none absolute z-0 rounded-full", className)}
      aria-hidden
    />
  );
}
