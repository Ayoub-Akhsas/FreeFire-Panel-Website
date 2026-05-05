import Image from "next/image";
import Link from "next/link";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function IconShield(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 3l7 3v6c0 4.5-3.2 8.7-7 10-3.8-1.3-7-5.5-7-10V6l7-3Z"
        className="stroke-[#c084fc]"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12.5l1.5 1.5 3.5-4"
        className="stroke-[#c084fc]"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconBolt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        className="fill-[#c084fc]"
        d="M14 2 4 14h6l-2 8 12-12h-6l2-8Z"
      />
    </svg>
  );
}

function smallCardIconWrap(children: React.ReactNode) {
  return (
    <span className="inline-flex size-11 items-center justify-center rounded-full bg-black/50 ring-1 ring-white/10">
      {children}
    </span>
  );
}

/** Match the main glass style used across the site. */
const glassCardBorder = cx(
  "rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl",
  "ring-1 ring-white/5 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.85)]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
  "transition duration-300",
  "hover:border-white/15 hover:bg-white/[0.055] hover:ring-white/10",
);

const largeFeatureShell = cx(
  "rounded-2xl border border-transparent ring-1 ring-transparent",
  "shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]",
  "transition duration-300",
  "hover:border-[#a020f0]/50 hover:ring-[#a020f0]/35",
  "focus-visible:border-[#a020f0]/50 focus-visible:ring-[#a020f0]/35 focus-visible:outline-none",
);

import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function WhyChooseSection() {
  const paymentLogos = [
    { src: "/Visa.png", alt: "Visa" },
    { src: "/Mastercard.png", alt: "Mastercard" },
    { src: "/Crypto.png", alt: "Crypto" },
    { src: "/Cihbank.png", alt: "CIH Bank" },
    { src: "/Bmce.png", alt: "BMCE" },
    { src: "/Barid.png", alt: "Barid" },
    { src: "/Orange.png", alt: "Orange" },
  ] as const;

  return (
    <section className="relative text-white">
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pb-28 sm:pt-12">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Why choose Prime Storm?
          </h2>
          <p className="mt-3 text-pretty text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            The most trusted name in gaming tools — undetected software, instant delivery, and
            24/7 support you can count on.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3 lg:grid-rows-2">
          <ScrollReveal delay={0.1} className="lg:col-start-1 lg:row-span-2 lg:row-start-1 h-full">
            <Link
              href="/products"
              className={cx(
                "group relative isolate min-h-[280px] overflow-hidden block h-full",
                largeFeatureShell,
              )}
            >
              <Image
                src="/hero-bg.jpg"
                alt=""
                fill
                className="object-cover opacity-50 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-55"
                sizes="(max-width: 1024px) 100vw, 33vw"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/20" />
              <div className="relative flex h-full min-h-[280px] flex-col justify-end p-6 sm:p-7 lg:min-h-[420px]">
                <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#a020f0]/25 px-3 py-1 text-xs font-medium text-[#e9d5ff] ring-1 ring-[#a020f0]/45">
                  <span aria-hidden>★</span> Best seller
                </span>
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Prime Storm Panel
                </h3>
                <p className="mt-2 max-w-md text-sm leading-7 text-white/75 sm:text-[15px]">
                  Enjoy with a smooth, safe, anti-blacklist experience.
                </p>
                <span
                  className={cx(
                    "mt-5 inline-flex w-fit items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium",
                    "bg-gradient-to-r from-[#a020f0] to-[#7c3aed] text-white shadow-lg shadow-[#a020f0]/35",
                    "ring-1 ring-white/15 transition group-hover:brightness-110",
                  )}
                >
                  View product
                </span>
              </div>
            </Link>
          </ScrollReveal>

          <ScrollReveal delay={0.2} className={cx("p-6 sm:p-7 lg:col-start-2 lg:row-start-1 h-full", glassCardBorder)}>
            <div className="flex flex-col gap-4">
              {smallCardIconWrap(<IconShield className="size-6" />)}
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Trusted service</h3>
                <p className="mt-2 text-sm leading-7 text-white/65">
                Trusted service — we’ve successfully served over 1000+ satisfied customers with zero issues and consistently positive feedback.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.3} className={cx("p-6 sm:p-7 lg:col-start-3 lg:row-start-1 h-full", glassCardBorder)}>
            <div className="flex flex-col gap-4">
              {smallCardIconWrap(<IconBolt className="size-6" />)}
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Instant delivery</h3>
                <p className="mt-2 text-sm leading-7 text-white/65">
                  Enjoy instant delivery — receive your product immediately after payment with no delays, no complications, just a smooth and seamless experience.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal
            delay={0.4}
            className={cx(
              "relative overflow-hidden p-6 sm:p-7 lg:col-span-2 lg:col-start-2 lg:row-start-2",
              glassCardBorder,
            )}
          >
            <div>
              <h3 className="text-lg font-semibold tracking-tight">Secure payments</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/65">
              You can complete your payment easily and securely using your preferred method, whether national or international.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-4 sm:gap-x-8">
                {paymentLogos.map((logo) => (
                  <span key={logo.src} className="inline-flex items-center" title={logo.alt}>
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      width={160}
                      height={56}
                      className="h-9 w-auto object-contain opacity-100 sm:h-10"
                    />
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
