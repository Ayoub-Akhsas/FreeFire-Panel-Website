import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { HeroTypewriterTitle } from "@/components/hero/HeroTypewriterTitle";

type HeroProps = {
  title: string;
  /** Static white text before the animated phrase (e.g. `"& "`). */
  highlightPrefix?: string;
  /** Gradient line; only this part uses the typewriter effect. */
  highlightTypewriter: string;
  subtitle: string;
  trustText?: string;
  primaryCta?: { label: string; href: string; target?: string; rel?: string };
  secondaryCta?: { label: string; href: string; target?: string; rel?: string };
  backgroundImageSrc?: string;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function IconCart(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 4h2l2.4 11.1a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L23 8H7.2" />
      <path d="M9 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
      <path d="M18 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
    </svg>
  );
}

function IconDiscord(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M19.34 5.46a16.22 16.22 0 0 0-3.9-1.24.06.06 0 0 0-.07.03c-.17.3-.36.68-.5.99a15.2 15.2 0 0 0-4.59 0c-.14-.31-.34-.69-.5-.99a.06.06 0 0 0-.07-.03c-1.36.23-2.68.65-3.9 1.24a.05.05 0 0 0-.03.02C3.32 9.13 2.86 12.67 3.09 16.17c0 .02.01.05.03.06 1.49 1.1 2.94 1.77 4.35 2.21.03.01.06 0 .08-.03.33-.45.63-.93.88-1.44.02-.04 0-.08-.04-.09-.48-.18-.94-.4-1.39-.64-.04-.02-.04-.09 0-.12.1-.08.2-.16.3-.24.02-.02.04-.02.07-.01 2.92 1.34 6.08 1.34 8.97 0 .02-.01.05-.01.07.01.1.08.2.16.3.24.04.03.03.1 0 .12-.45.25-.92.46-1.39.64-.04.02-.06.06-.04.09.26.51.55.99.88 1.44.02.03.05.04.08.03 1.41-.44 2.86-1.11 4.35-2.21.02-.01.03-.03.03-.06.28-4.05-.47-7.55-2.66-10.69a.05.05 0 0 0-.03-.02ZM8.68 14.49c-.88 0-1.6-.8-1.6-1.79s.7-1.79 1.6-1.79c.9 0 1.62.81 1.6 1.79 0 .99-.7 1.79-1.6 1.79Zm6.64 0c-.88 0-1.6-.8-1.6-1.79s.7-1.79 1.6-1.79c.9 0 1.62.81 1.6 1.79 0 .99-.7 1.79-1.6 1.79Z" />
    </svg>
  );
}

export function Hero({
  title,
  highlightPrefix = "",
  highlightTypewriter,
  subtitle,
  trustText = "Excellent on Trustpilot",
  primaryCta = {
    label: "Shop Now",
    href: "https://discord.gg/3CNuaDKK8q",
    target: "_blank",
    rel: "noopener noreferrer",
  },
  secondaryCta = {
    label: "Join Community",
    href: "https://discord.gg/VhgMmv5KTj",
    target: "_blank",
    rel: "noopener noreferrer",
  },
  backgroundImageSrc,
}: HeroProps) {
  return (
    <section className="relative isolate min-h-[86vh] overflow-hidden text-white">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        {backgroundImageSrc ? (
          <Image
            src={backgroundImageSrc}
            alt=""
            fill
            priority
            unoptimized
            className="object-cover object-[62%_22%] opacity-45"
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-b from-[#07142d]/85 via-[#050913]/90 to-black" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-20 pt-28 sm:px-6 md:pt-32">
        <div className="relative w-full">
          {/* subtle glow */}
          <div
            className={cx(
              "pointer-events-none absolute left-1/2 top-8 h-56 w-[38rem] -translate-x-1/2 rounded-full blur-3xl",
              "bg-[radial-gradient(circle_at_50%_50%,rgba(160,32,240,0.38),transparent_60%)]",
            )}
            aria-hidden="true"
          />

          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 ring-1 ring-white/10 backdrop-blur">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-300/30">
                <span className="size-2 rounded-full bg-emerald-300" />
              </span>
              <span className="text-xs font-medium text-white/80">
                {trustText}
              </span>
            </div>

            <HeroTypewriterTitle
              title={title}
              highlightPrefix={highlightPrefix}
              highlightTypewriter={highlightTypewriter}
              className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl"
            />

            <p className="mt-5 max-w-2xl text-pretty text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              {subtitle}
            </p>

            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                href={primaryCta.href}
                target={primaryCta.target}
                rel={primaryCta.rel}
                variant="primary"
              >
                <span className="inline-flex items-center gap-2">
                  <IconCart className="size-[18px]" />
                  <span>{primaryCta.label}</span>
                </span>
              </Button>
              <Button
                href={secondaryCta.href}
                target={secondaryCta.target}
                rel={secondaryCta.rel}
                variant="secondary"
              >
                <span className="inline-flex items-center gap-2">
                  <IconDiscord className="size-[18px]" />
                  <span>{secondaryCta.label}</span>
                </span>
              </Button>
            </div>

            <div className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { k: "6K+", v: "customers" },
                { k: "24/7", v: "support" },
                { k: "Instant", v: "delivery" },
                { k: "Secure", v: "payments" },
              ].map((s) => (
                <div
                  key={s.v}
                  className="rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10 backdrop-blur"
                >
                  <div className="text-lg font-semibold tracking-tight">
                    {s.k}
                  </div>
                  <div className="text-xs text-white/65">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

