"use client";

import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const glassCard = cx(
  "rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur",
  "ring-1 ring-white/5 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.85)]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
);

function FeatureItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm text-white/75">
      <span
        className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-[#c084fc] shadow-[0_0_12px_rgba(160,32,240,0.6)]"
        aria-hidden="true"
      />
      <span>{children}</span>
    </li>
  );
}

function IconChevronLeft(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M14.5 5.5 8.5 12l6 6.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M9.5 5.5 15.5 12l-6 6.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ACCORDION_ITEMS = [
  {
    id: "aimCombat",
    title: "AIM & COMBAT",
    items: ["Aimbot Rage", "Aimbot Rage 360", " Silent Aim", "Silent Aim 360", "Rapid Fire [ Internal ]"
      , "No Recoil", "No Reload", "Ignore Knocked", "Draw FOV", "Control FOV"],
  },
  {
    id: "misc",
    title: "MISC",
    items: ["Teleport Enemy","Teleport Mark","Auto Teleport","Teleport Map [All Citys]","Speed Hack","Up Player"
      ,"Ultra Fly Hack","Down Player","Levitate","Infinity Ammo","Infinity Character","Pull [Player + Head ( Magnet )]"
      ,"Fly Hack [Control Depth Height]","Mouvment 360 [Control Speed]","Vision Hack [Control Vision Zoom]"
    ],
  },
  {
    id: "visualsEsp",
    title: "VISUALS (ESP)",
    items: ["ESP Lines","ESP Line Tracker","ESP Arrows360","ESP Box","ESP Filled","ESP Weapon"
      ,"ESP Name","ESP Health","ESP Distance","ESP Bones","ESP Radar","ESP Wukong"
    ],
  },
  {
    id: "fakeLag",
    title: "Fake Lag",
    items: ["Freeze Lag","Ghost Hack","Aim Lag"],
  },
  {
    id: "visualsSettingsEsp",
    title: "VISUALS-SETTINGS (ESP)",
    items: ["ESP Point : [ Point + Centre + Bottom]","ESP Distance : [Control Distance]","Box Type : [Normal + Filled + Corners]","Bones Thickness : [Control Bones Thickness]",
      "Custom Esp Name : [Write Bot Name]","Line Color"
      ,"Filled Color","Box Color","Name Color","Bones Color"
    ],
  },
  {
    id: "chams",
    title: "CHAMS",
    items: ["Chams 3D","Chams Pick","Chams Glow","Chams Glow RGB"
      ,"Chams Translucent","Chams Black RGB","Chams Moco","Full Chams Color Controller"
    ],
  },
  {
    id: "settings",
    title: "SETTINGS",
    items: ["Hide Menu Key", "Show / Hide Logs UI", "Stream Mode", "Close Emulator"],
  },
] as const;

type AccordionId = (typeof ACCORDION_ITEMS)[number]["id"];

const PANNELMENU_COUNT = 14;

import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function LauncherMenuSection() {
  const images = useMemo(
    () =>
      Array.from({ length: PANNELMENU_COUNT }, (_, i) => {
        const n = i + 1;
        return {
          src: `/Pannelmenu/Pannelmenu${n}.PNG`,
          alt: `Prime Storm launcher and menu screenshot ${n}`,
        };
      }),
    [],
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<-1 | 1>(1);
  const [openAccordion, setOpenAccordion] = useState<AccordionId | null>("aimCombat");

  function toggleAccordion(id: AccordionId) {
    setOpenAccordion((prev) => (prev === id ? null : id));
  }

  function prev() {
    setDirection(-1);
    setActiveIdx((i) => (i - 1 + images.length) % images.length);
  }

  function next() {
    setDirection(1);
    setActiveIdx((i) => (i + 1) % images.length);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images.length]);

  return (
    <section className="relative text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 xl:max-w-7xl">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            LAUNCHER <span className="text-white/60">&</span> MENU
          </h2>
          <p className="mt-3 text-pretty text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            Premium launcher flow and a clean in-game menu — built for speed, control, and a
            polished Prime Storm experience.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.88fr)] lg:items-start lg:gap-6">
          {/* Left: preview / gallery card — items-start prevents grid stretch matching the tall right column */}
          <ScrollReveal delay={0.1} className={cx("relative h-fit overflow-hidden", glassCard)}>
            <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_18%_18%,rgba(160,32,240,0.22),transparent_55%),radial-gradient(900px_circle_at_80%_60%,rgba(56,189,248,0.18),transparent_55%)]" />
            <div className="relative p-1.5 sm:p-2">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black ring-1 ring-white/5">
                  <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-white/[0.05] via-transparent to-transparent" />

                  {/* Carousel: fixed aspect + min height so preview feels larger */}
                  <div className="relative aspect-[16/10] w-full min-h-[240px] sm:min-h-[280px] lg:min-h-[360px] xl:min-h-[400px]">
                    {images.map((img, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <div
                          key={img.src}
                          className={cx(
                            "absolute inset-0 h-full w-full transition duration-300 ease-out",
                            active ? "opacity-100" : "opacity-0",
                            active
                              ? "translate-x-0"
                              : direction === 1
                                ? "translate-x-2"
                                : "-translate-x-2",
                          )}
                          aria-hidden={!active}
                        >
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            priority={idx === 0}
                            className="h-full w-full object-cover object-center"
                            sizes="(max-width: 1024px) 100vw, 58vw"
                          />
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={prev}
                      className={cx(
                        "absolute left-3 top-1/2 -translate-y-1/2 z-10",
                        "inline-flex size-10 items-center justify-center rounded-full",
                        "bg-black/55 text-white ring-1 ring-white/15 backdrop-blur",
                        "transition hover:bg-black/70 hover:ring-white/25",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60",
                      )}
                      aria-label="Previous screenshot"
                    >
                      <IconChevronLeft className="size-5" />
                    </button>

                    <button
                      type="button"
                      onClick={next}
                      className={cx(
                        "absolute right-3 top-1/2 -translate-y-1/2 z-10",
                        "inline-flex size-10 items-center justify-center rounded-full",
                        "bg-black/55 text-white ring-1 ring-white/15 backdrop-blur",
                        "transition hover:bg-black/70 hover:ring-white/25",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60",
                      )}
                      aria-label="Next screenshot"
                    >
                      <IconChevronRight className="size-5" />
                    </button>

                    <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white/75 ring-1 ring-white/10">
                      {activeIdx + 1}/{images.length}
                    </div>
                  </div>
                </div>
            </div>
          </ScrollReveal>

          {/* Right: menu/features card */}
          <ScrollReveal delay={0.2} className={cx("relative overflow-hidden", glassCard)}>
            <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_15%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(900px_circle_at_70%_65%,rgba(160,32,240,0.22),transparent_55%)]" />
            <div className="relative p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-white/55">
                    In-game menu
                  </div>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                    PRIME STORM MENU
                  </h3>
                </div>
                <Button
                  href="https://discord.gg/VhgMmv5KTj"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="sm"
                  className="shrink-0"
                >
                  Join Discord
                </Button>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                {ACCORDION_ITEMS.map((section) => {
                  const isOpen = openAccordion === section.id;
                  const panelId = `launcher-accordion-${section.id}`;
                  const triggerId = `${panelId}-trigger`;
                  return (
                    <div
                      key={section.id}
                      className="overflow-hidden rounded-2xl border border-white/10 bg-black/35 ring-1 ring-white/5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleAccordion(section.id)}
                        className={cx(
                          "flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left",
                          "transition-colors hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/50 focus-visible:ring-inset",
                        )}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        id={triggerId}
                      >
                        <span className="text-sm font-semibold tracking-wide text-white/90">
                          {section.title}
                        </span>
                        <IconChevronDown
                          className={cx(
                            "size-5 shrink-0 text-[#c084fc] transition-transform duration-300 ease-out",
                            isOpen && "-rotate-180",
                          )}
                        />
                      </button>
                      <div
                        className={cx(
                          "grid overflow-hidden transition-[grid-template-rows] duration-300 ease-out",
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                        )}
                      >
                        <div
                          className={cx("min-h-0", !isOpen && "pointer-events-none")}
                          aria-hidden={!isOpen}
                        >
                          <ul
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            className="space-y-2 px-4 pb-4 pt-0"
                          >
                            {section.items.map((label) => (
                              <FeatureItem key={label}>{label}</FeatureItem>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 ring-1 ring-white/5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-white/75">
                    Need help installing or configuring? Join the community for instant support.
                  </div>
                  <a
                    href="https://discord.gg/VhgMmv5KTj"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10"
                  >
                    Open server
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

