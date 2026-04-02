export function UnifiedPageBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 -z-10"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[#050913]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#05010a]/90 to-black" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_50%_28%,rgba(160,32,240,0.32),transparent_58%),radial-gradient(900px_circle_at_65%_60%,rgba(217,70,239,0.22),transparent_58%)]" />
      <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:64px_64px]" />
    </div>
  );
}
