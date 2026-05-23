"use client";

import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { HeroHighlightIconDefs } from "@/components/ui/HeroHighlightIconDefs";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { HERO_HIGHLIGHT_GRADIENT_CLASSES, HERO_HIGHLIGHT_ICON_STROKE } from "@/lib/heroHighlight";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const iconClass = "size-10";

function IconUsers({ stroke = HERO_HIGHLIGHT_ICON_STROKE, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={stroke} aria-hidden {...props}>
      <path
        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="7" r="4" strokeWidth="1.75" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUptime({ stroke = HERO_HIGHLIGHT_ICON_STROKE, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={stroke} aria-hidden {...props}>
      <circle cx="12" cy="12" r="10" strokeWidth="1.75" />
      <path d="M12 6v6l4 2" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPerformance({ stroke = HERO_HIGHLIGHT_ICON_STROKE, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={stroke} aria-hidden {...props}>
      <path
        d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconExperience({ stroke = HERO_HIGHLIGHT_ICON_STROKE, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={stroke} aria-hidden {...props}>
      <path
        d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M6 9v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9M6 9h12"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 9V5" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

const STATS = [
  {
    id: "users",
    Icon: IconUsers,
    prefix: "",
    value: 10,
    suffix: "K+",
    decimals: 0,
    label: "Active Users",
  },
  {
    id: "uptime",
    Icon: IconUptime,
    prefix: "",
    value: 99.9,
    suffix: "%",
    decimals: 1,
    label: "Uptime",
  },
  {
    id: "performance",
    Icon: IconPerformance,
    prefix: "<",
    value: 5,
    suffix: "ms",
    decimals: 0,
    label: "Performance",
  },
  {
    id: "experience",
    Icon: IconExperience,
    prefix: "",
    value: 5,
    suffix: "+",
    decimals: 0,
    label: "Years Experience",
  },
] as const;

type StatItem = (typeof STATS)[number];

function StatCounterItem({
  stat,
  iconSizeClass,
  valueClassName,
  labelClassName,
}: {
  stat: StatItem;
  iconSizeClass: string;
  valueClassName: string;
  labelClassName: string;
}) {
  return (
    <div className="flex flex-row items-center justify-center gap-4">
      <div className="flex shrink-0 items-center justify-center">
        <stat.Icon className={iconSizeClass} />
      </div>
      <div className="flex min-w-0 flex-col text-left">
        <p className={valueClassName}>
          <AnimatedCounter
            value={stat.value}
            prefix={stat.prefix}
            suffix={stat.suffix}
            decimals={stat.decimals}
            className={cx("tracking-tight", HERO_HIGHLIGHT_GRADIENT_CLASSES)}
          />
        </p>
        <p className={labelClassName}>{stat.label}</p>
      </div>
    </div>
  );
}

export function StatsCounterSection({ embedded = false }: { embedded?: boolean }) {
  if (embedded) {
    return (
      <div className="relative w-full bg-transparent text-white" role="group" aria-label="Platform statistics">
        <HeroHighlightIconDefs />
        <ScrollReveal className="w-full bg-transparent">
          <ul className="grid w-full grid-cols-2 gap-x-6 gap-y-10 bg-transparent sm:grid-cols-4 sm:gap-x-10 sm:gap-y-0">
            {STATS.map((stat, index) => (
              <li key={stat.id} className="flex w-full justify-center bg-transparent">
                <ScrollReveal delay={index * 0.08} className="w-full bg-transparent">
                  <StatCounterItem
                    stat={stat}
                    iconSizeClass="size-9"
                    valueClassName="text-2xl sm:text-3xl lg:text-4xl lg:leading-none"
                    labelClassName="mt-2 text-sm font-medium text-white/60 sm:text-base"
                  />
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    );
  }

  return (
    <section className="relative w-full text-white" aria-label="Platform statistics">
      <div className="relative overflow-hidden border-y border-white/[0.06] bg-gradient-to-br from-[#060908] via-[#0a1210] to-[#0e1a14]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, transparent, transparent 12px, rgba(255,255,255,0.15) 12px, rgba(255,255,255,0.15) 13px)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(14,107,54,0.18),transparent_70%)]"
          aria-hidden
        />

        <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <HeroHighlightIconDefs />
          <ScrollReveal>
            <ul className="grid w-full grid-cols-2 gap-10 sm:gap-8 lg:grid-cols-4 lg:gap-6">
              {STATS.map((stat, index) => (
                <li key={stat.id} className="flex w-full justify-center">
                  <ScrollReveal delay={index * 0.08} className="w-full">
                    <StatCounterItem
                      stat={stat}
                      iconSizeClass={iconClass}
                      valueClassName="text-3xl sm:text-4xl lg:text-[2.5rem] lg:leading-none"
                      labelClassName="mt-3 text-sm font-medium text-white/60 sm:text-base"
                    />
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
