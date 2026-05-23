"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { HERO_HIGHLIGHT_GRADIENT_CLASSES } from "@/lib/heroHighlight";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
type HeroProps = {
  title: string;
  highlightText?: string;
  subtitle: string;
  trustText?: string;
  primaryCta?: { label: string; href: string; target?: string; rel?: string };
  secondaryCta?: { label: string; href: string; target?: string; rel?: string };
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

function IconFeatures(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}


// Smoother, more elegant spring transition
const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1,
      ease: [0.16, 1, 0.3, 1]
    }
  },
};

const floatVariants: any = {
  animate: {
    y: [0, -12, 0],
    transition: {
      duration: 8,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

const floatElementsVariants: any = {
  animate: {
    y: [0, 8, 0],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut",
      delay: 1,
    },
  },
};

export function Hero({
  title,
  highlightText = "",
  subtitle,
  trustText = "100% UNDETECTED",
  primaryCta = {
    label: "Get Access",
    href: "https://discord.gg/3CNuaDKK8q",
    target: "_blank",
    rel: "noopener noreferrer",
  },
  secondaryCta = {
    label: "View Features",
    href: "#features",
  },
}: HeroProps) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Subtle parallax mapping
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  return (
    <section
      ref={containerRef}
      className="relative flex shrink-0 flex-col overflow-hidden bg-transparent text-white"
    >
      {/* Hero two-column layout (text + GIF only) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 sm:pt-[5.25rem] lg:px-8 lg:pt-24">
        <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">

          {/* Left Column (Text & Buttons) */}
          <motion.div
            className="flex flex-col items-center space-y-6 text-center sm:space-y-7 lg:col-span-6 lg:items-start lg:text-left lg:space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <div className="mt-1 flex w-full flex-col items-center gap-4 text-center sm:mt-2 lg:items-start lg:text-left">
              <motion.div
                variants={itemVariants}
                className="inline-flex w-fit items-center gap-3 rounded-full bg-white/5 px-4 py-2 ring-1 ring-white/10 backdrop-blur-md"
              >
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-300/30">
                  <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,1)]" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
                  {trustText}
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-balance text-[2.5rem] font-bold leading-[1.15] tracking-tight sm:text-[3.5rem] lg:text-[4.25rem]"
              >
                <span className="text-white">{title}</span>{" "}
                {highlightText ? (
                  <span className={HERO_HIGHLIGHT_GRADIENT_CLASSES}>{highlightText}</span>
                ) : null}
              </motion.h1>
            </div>

            <motion.p
              variants={itemVariants}
              className="max-w-xl text-pretty text-[17px] font-medium leading-relaxed text-white/60 sm:text-lg sm:leading-[1.8]"
            >
              {subtitle}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex w-full flex-col justify-center gap-4 sm:flex-row sm:gap-5 lg:justify-start"
            >
              <Button
                href={primaryCta.href}
                target={primaryCta.target}
                rel={primaryCta.rel}
                variant="primary"
                wrapperClassName="w-full sm:w-auto"
                className="w-full sm:w-auto px-10 py-[18px] text-[15px] sm:text-base"
              >
                <span className="inline-flex items-center gap-2">
                  <IconCart className="size-[22px]" />
                  <span className="font-semibold tracking-wide">{primaryCta.label}</span>
                </span>
              </Button>

              <Button
                href={secondaryCta.href}
                target={secondaryCta.target}
                rel={secondaryCta.rel}
                variant="secondary"
                wrapperClassName="w-full sm:w-auto"
                className="w-full sm:w-auto px-10 py-[18px] text-[15px] sm:text-base bg-white/5 border border-white/10"
              >
                <span className="inline-flex items-center gap-2 text-white/80 group-hover:text-white transition-colors">
                  <IconFeatures className="size-5" />
                  <span className="font-semibold tracking-wide">{secondaryCta.label}</span>
                </span>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Column (Visual Container) */}
          <motion.div
            className="relative mx-auto mt-10 w-full max-w-[90%] perspective-[1200px] sm:mt-12 lg:col-span-6 lg:mt-0 lg:max-w-none"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: imageY }}
          >
            <motion.div
              variants={floatVariants}
              animate="animate"
              className="relative z-10 [transform-style:preserve-3d]"
              whileHover={{ rotateY: -5, rotateX: 2, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* Refined Premium Glow effect behind image */}
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#0e6b36]/40 to-blue-500/40 opacity-30 blur-2xl group-hover:opacity-60 transition duration-1000"></div>

              <div className="relative aspect-[16/11] sm:aspect-[4/3] overflow-hidden rounded-2xl bg-[#060A14] ring-1 ring-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
                <Image
                  src="/panneltest.gif"
                  alt="Prime Storm panel preview"
                  fill
                  className="z-20 object-cover"
                  sizes="(max-width: 1024px) 90vw, 50vw"
                  unoptimized
                  priority
                />

                {/* Overlay gradient for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#02050a]/90 via-black/20 to-transparent pointer-events-none z-10" />

                {/* Parallax UI elements */}
                <motion.div variants={floatElementsVariants} animate="animate" className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-30">
                  <div className="flex gap-2 p-2 rounded-full bg-black/40 backdrop-blur-md ring-1 ring-white/10">
                    <div className="size-2.5 rounded-full bg-[#FF5F56] shadow-[0_0_8px_rgba(255,95,86,0.6)]"></div>
                    <div className="size-2.5 rounded-full bg-[#FFBD2E] shadow-[0_0_8px_rgba(255,189,46,0.6)]"></div>
                    <div className="size-2.5 rounded-full bg-[#27C93F] shadow-[0_0_8px_rgba(39,201,63,0.6)]"></div>
                  </div>
                  <div className="h-2 w-20 rounded-full bg-white/20 backdrop-blur-md ring-1 ring-white/10"></div>
                </motion.div>

                <motion.div variants={floatElementsVariants} animate="animate" className="absolute bottom-5 left-5 flex gap-4">
                  <div className="h-10 w-10 rounded-xl bg-black/40 backdrop-blur-md ring-1 ring-white/10 flex items-center justify-center shadow-lg">
                    <div className="size-4 rounded-full bg-[#0e6b36]/60 ring-2 ring-[#0e6b36]"></div>
                  </div>
                  <div className="h-10 w-36 rounded-xl bg-black/40 backdrop-blur-md ring-1 ring-white/10 overflow-hidden relative shadow-lg">
                    <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-white/5 border-r border-white/5"></div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
