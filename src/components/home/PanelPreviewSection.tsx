"use client";

import Image from "next/image";
import { useState } from "react";
import { Orbitron } from "next/font/google";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { brandLogoSrc } from "@/lib/brand";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  display: "swap",
  variable: "--font-orbitron",
});

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

/* ─── Toggle Switch (pill capsule) ─── */
function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cx(
        "relative inline-flex h-[18px] w-[34px] shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60",
        checked
          ? "border-[#2dd474] bg-[#2dd474]"
          : "border-white/20 bg-white/10",
      )}
    >
      <span
        className={cx(
          "pointer-events-none inline-block size-[14px] rounded-full shadow-md transition-transform duration-200",
          checked ? "translate-x-[14px] bg-white" : "translate-x-0 bg-white/60",
        )}
      />
    </button>
  );
}

/* ─── Checkbox (square) ─── */
function PreviewCheckbox({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cx(
        "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[3px] border transition",
        checked
          ? "border-[#2dd474]/60 bg-[#2dd474]/15"
          : "border-white/20 bg-white/[0.04]",
        "hover:border-[#2dd474]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60",
      )}
      aria-label={label}
      aria-pressed={checked}
    >
      {checked ? (
        <svg viewBox="0 0 12 12" className="size-3 text-[#2dd474]" aria-hidden>
          <path
            fill="currentColor"
            d="M10.2 3.2a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 0 1-1.06 0L1.8 6.86a.75.75 0 1 1 1.06-1.06l2.47 2.47 4.72-4.72a.75.75 0 0 1 1.06 0Z"
          />
        </svg>
      ) : null}
    </button>
  );
}

/* ─── Slider Row ─── */
function PreviewSliderRow({
  label,
  value,
  min,
  max,
  step,
  onDec,
  onInc,
  accentLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onDec: () => void;
  onInc: () => void;
  accentLabel?: boolean;
}) {
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const display = Number.isInteger(step) && step >= 1 ? String(value) : value.toFixed(1);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[13px]">
        <span className={accentLabel ? "font-medium text-[#2dd474]" : "text-white/80"}>{label}</span>
        <span className="font-semibold text-white/90">{display}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDec}
          className="flex size-[22px] items-center justify-center rounded-[4px] border border-white/15 bg-white/[0.04] text-[11px] font-medium text-white/60 transition hover:border-[#2dd474]/40 hover:text-white/80 focus-visible:outline-none"
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <div className="relative h-[6px] flex-1 rounded-full bg-white/[0.08]">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[#2dd474] transition-all"
            style={{ width: `${fill}%` }}
          />
          <div
            className="absolute top-1/2 size-[14px] -translate-y-1/2 rounded-full border-2 border-[#0a0e0c] bg-[#2dd474] shadow-[0_0_8px_rgba(45,212,116,0.5)] transition-all"
            style={{ left: `calc(${fill}% - 7px)` }}
          />
        </div>
        <button
          type="button"
          onClick={onInc}
          className="flex size-[22px] items-center justify-center rounded-[4px] border border-white/15 bg-white/[0.04] text-[11px] font-medium text-white/60 transition hover:border-[#2dd474]/40 hover:text-white/80 focus-visible:outline-none"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

/* ─── Card with left-aligned title + bottom border ─── */
function PanelCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "rounded-lg border border-white/[0.06] bg-[#0c0f0e] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]",
        className,
      )}
    >
      <div className="border-b border-white/[0.06] px-5 py-3">
        <p className="text-[13px] font-bold tracking-wide text-white/95">{title}</p>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

/* ─── Sidebar Icons ─── */
const SIDEBAR_ICONS = ["skull", "eye", "wrench", "bell", "crosshair", "globe", "gear"] as const;
type SidebarIconId = (typeof SIDEBAR_ICONS)[number];

function SidebarSvgIcon({ type, className }: { type: SidebarIconId; className?: string }) {
  const c = cx("size-[18px]", className);
  switch (type) {
    case "skull":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none">
          <path
            d="M12 2C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17h2v2h4v-2h2v-2.3c1.8-1.2 3-3.3 3-5.7 0-3.9-3.1-7-7-7Z"
            fill="currentColor"
          />
          <circle cx="9.5" cy="9" r="1.5" fill="#0a0e0c" />
          <circle cx="14.5" cy="9" r="1.5" fill="#0a0e0c" />
          <path d="M10 13h4" stroke="#0a0e0c" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M7 20l3-2M17 20l-3-2M7 22l3-2M17 22l-3-2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "eye":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "wrench":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    case "crosshair":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
        </svg>
      );
    case "gear":
    default:
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
  }
}

function SidebarIconButton({
  type,
  active,
  onSelect,
}: {
  type: SidebarIconId;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cx(
        "relative flex aspect-square size-10 shrink-0 items-center justify-center rounded-lg transition",
        active
          ? "bg-[#0e6b36]/35 ring-1 ring-[#2dd474]/40"
          : "bg-transparent hover:bg-white/[0.04]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60",
      )}
      aria-label={`${type} tab`}
      aria-pressed={active}
    >
      {active ? (
        <span className="absolute -right-[3px] top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#2dd474]" aria-hidden />
      ) : null}
      <SidebarSvgIcon type={type} className={active ? "text-[#2dd474]" : "text-white/50"} />
    </button>
  );
}

/* ─── Helpers ─── */
const TARGET_OPTIONS = ["Neck", "Head", "Chest", "Body"] as const;
const CAMARA_OPTIONS = ["None", "Low", "Medium", "High"] as const;

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/* ═══════════════════════════════════════════════
   Main Section
   ═══════════════════════════════════════════════ */
export function PanelPreviewSection() {
  const [activeSidebar, setActiveSidebar] = useState<SidebarIconId>("skull");
  const [enableAimbot, setEnableAimbot] = useState(false);
  const [fov, setFov] = useState(100);
  const [distance, setDistance] = useState(500);
  const [targetIdx, setTargetIdx] = useState(0);
  const [functions, setFunctions] = useState({
    bugMira: false,
    triggerbot: false,
    sniperScope: false,
    cambioRapido: false,
  });
  const [camaraIdx, setCamaraIdx] = useState(0);
  const [increased, setIncreased] = useState(3);

  const toggleFunction = (key: keyof typeof functions) => {
    setFunctions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      className="relative z-10 overflow-hidden bg-transparent pt-16 text-white sm:pt-20"
      aria-label="Panel preview demo"
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        <ScrollReveal className="mx-auto max-w-3xl px-2 py-8 text-center sm:py-10">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            PANEL <span className="text-white/60">PREVIEW</span>
          </h2>
          <p className="mt-3 text-pretty text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            Try the panel layout — toggles and sliders update locally with no connection to the game.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.15} className="mt-12 flex justify-center sm:mt-14">
          <div
            className={cx(
              "w-full max-w-[920px] overflow-hidden rounded-xl",
              "border border-[#0e6b36]/30 bg-[#0a0e0c] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(14,107,54,0.35)]",
              "ring-1 ring-white/10",
              orbitron.className,
            )}
          >
            {/* ── Panel Body ── */}
            <div className="flex min-h-[480px] sm:min-h-[520px]">
              {/* ─── Sidebar ─── */}
              <aside className="flex w-[56px] shrink-0 flex-col items-center border-r border-white/[0.06] bg-[#060908] py-3">
                {/* Logo — overlaps slightly at top-left, matching screenshot */}
                <div className="relative mb-4 size-11 overflow-hidden rounded-lg ring-1 ring-white/10">
                  <Image src={brandLogoSrc} alt="" fill className="object-contain p-0.5" sizes="44px" unoptimized />
                </div>

                {/* Top 5 icons */}
                <div className="flex flex-col items-center gap-1">
                  {SIDEBAR_ICONS.slice(0, 5).map((icon) => (
                    <SidebarIconButton
                      key={icon}
                      type={icon}
                      active={activeSidebar === icon}
                      onSelect={() => setActiveSidebar(icon)}
                    />
                  ))}
                </div>

                <div className="flex-1" />

                {/* Bottom 2 icons */}
                <div className="flex flex-col items-center gap-1 pb-1">
                  {SIDEBAR_ICONS.slice(5).map((icon) => (
                    <SidebarIconButton
                      key={icon}
                      type={icon}
                      active={activeSidebar === icon}
                      onSelect={() => setActiveSidebar(icon)}
                    />
                  ))}
                </div>
              </aside>

              {/* ─── Content Grid ─── */}
              <div className="grid flex-1 grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-4">
                {/* ── Left: Aimbot Memory (spans full height) ── */}
                <PanelCard title="Aimbot Memory – External" className="flex flex-col sm:row-span-2">
                  <div className="flex flex-1 flex-col justify-between gap-5">
                    {/* Enable toggle */}
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-white/80">Enable Aimbot</span>
                      <ToggleSwitch
                        checked={enableAimbot}
                        onToggle={() => setEnableAimbot((v) => !v)}
                        label="Enable Aimbot"
                      />
                    </div>

                    {/* FOV slider */}
                    <PreviewSliderRow
                      label="Fov"
                      value={fov}
                      min={10}
                      max={360}
                      step={5}
                      accentLabel
                      onDec={() => setFov((v) => clamp(v - 5, 10, 360))}
                      onInc={() => setFov((v) => clamp(v + 5, 10, 360))}
                    />

                    {/* Distance slider */}
                    <PreviewSliderRow
                      label="Distance"
                      value={distance}
                      min={50}
                      max={1000}
                      step={10}
                      accentLabel
                      onDec={() => setDistance((v) => clamp(v - 10, 50, 1000))}
                      onInc={() => setDistance((v) => clamp(v + 10, 50, 1000))}
                    />

                    {/* Target selector */}
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-white/80">Target</span>
                      <button
                        type="button"
                        onClick={() => setTargetIdx((i) => (i + 1) % TARGET_OPTIONS.length)}
                        className="inline-flex min-w-[80px] items-center justify-between gap-3 rounded-[5px] border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-white/80 transition hover:border-[#2dd474]/30 focus-visible:outline-none"
                      >
                        {TARGET_OPTIONS[targetIdx]}
                        <span className="size-[7px] rounded-full bg-[#2dd474]" />
                      </button>
                    </div>
                  </div>
                </PanelCard>

                {/* ── Right Top: Functuins ── */}
                <PanelCard title="Functuins – External">
                  <ul className="space-y-4 text-[13px]">
                    {(
                      [
                        ["bugMira", "Bug Mira"],
                        ["triggerbot", "Triggerbot"],
                        ["sniperScope", "Sniper Scope"],
                        ["cambioRapido", "Cambio Rapido"],
                      ] as const
                    ).map(([key, label]) => (
                      <li key={key} className="flex items-center justify-between">
                        <span className="text-white/80">{label}</span>
                        <PreviewCheckbox
                          checked={functions[key]}
                          onToggle={() => toggleFunction(key)}
                          label={label}
                        />
                      </li>
                    ))}
                  </ul>
                </PanelCard>

                {/* ── Right Bottom: Keybins ── */}
                <PanelCard title="Keybins – External">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-white/90">Camara Supreme</span>
                      <button
                        type="button"
                        onClick={() => setCamaraIdx((i) => (i + 1) % CAMARA_OPTIONS.length)}
                        className="text-white/50 transition hover:text-[#2dd474] focus-visible:outline-none"
                      >
                        {CAMARA_OPTIONS[camaraIdx]}
                      </button>
                    </div>
                    <PreviewSliderRow
                      label="Increased"
                      value={increased}
                      min={0}
                      max={10}
                      step={0.5}
                      accentLabel
                      onDec={() => setIncreased((v) => clamp(Math.round((v - 0.5) * 10) / 10, 0, 10))}
                      onInc={() => setIncreased((v) => clamp(Math.round((v + 0.5) * 10) / 10, 0, 10))}
                    />
                  </div>
                </PanelCard>
              </div>
            </div>

            {/* ── Footer Bar ── */}
            <div className="flex items-center gap-3 border-t border-white/[0.06] bg-[#060908] px-4 py-2.5">
              <div className="relative size-7 shrink-0 overflow-hidden rounded-md ring-1 ring-white/10">
                <Image src={brandLogoSrc} alt="" fill className="object-contain p-0.5" sizes="28px" unoptimized />
              </div>
              <p className="text-[12px] font-bold tracking-widest text-white/90">
                PRIME STORM <span className="mx-0.5 text-white/30">|</span> COMPLEX
              </p>
            </div>
          </div>
        </ScrollReveal>

        <p className="mx-auto mt-4 max-w-lg text-center text-xs text-white/40">
          Demo UI only — changes stay in this preview and do not affect your account or game.
        </p>
      </div>
    </section>
  );
}
