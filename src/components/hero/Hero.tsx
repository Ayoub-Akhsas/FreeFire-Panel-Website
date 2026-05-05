"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { motion, useScroll, useTransform, useInView, animate } from "framer-motion";
import { useRef, useEffect } from "react";
import YouTube from "react-youtube";

type HeroProps = {
  title: string;
  highlightText?: string;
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


const HIGHLIGHT_GRADIENT_CLASSES = cx(
  "inline-block bg-clip-text font-bold text-transparent",
  "bg-[length:200%_100%]",
  "bg-[linear-gradient(90deg,#a855f7_0%,#c084fc_18%,#e9d5ff_36%,#a020f0_54%,#d8b4fe_72%,#f5f3ff_88%,#a855f7_100%)]",
  "[animation:hero-highlight-shimmer_7s_linear_infinite]"
);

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

function AnimatedCounter({ 
  value, 
  suffix = "", 
  prefix = "", 
  decimals = 0 
}: { 
  value: number; 
  suffix?: string; 
  prefix?: string; 
  decimals?: number; 
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (inView && ref.current) {
      const controls = animate(0, value, {
        duration: 2.5,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => {
          if (ref.current) {
            ref.current.textContent = prefix + (decimals > 0 ? v.toFixed(decimals) : Math.round(v)) + suffix;
          }
        },
      });
      return () => controls.stop();
    }
  }, [inView, value, prefix, suffix, decimals]);

  return <span ref={ref}>{prefix}0{suffix}</span>;
}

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
  backgroundImageSrc,
}: HeroProps) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Subtle parallax mapping
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const statsY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section
      ref={containerRef}
      className="relative isolate min-h-[90vh] overflow-hidden text-white flex flex-col justify-center pt-24 pb-16 lg:pt-32 lg:pb-24"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-[#02050a]">
        {backgroundImageSrc ? (
          <Image
            src={backgroundImageSrc}
            alt=""
            fill
            priority
            unoptimized
            className="object-cover object-[62%_22%] opacity-[0.15] mix-blend-screen"
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-b from-[#050914]/80 via-[#02050a]/95 to-[#02050a]" />

        {/* Subtle blurred background glow - Refined */}
        <div
          className={cx(
            "pointer-events-none absolute left-[15%] top-[10%] h-[50rem] w-[50rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[180px] opacity-20",
            "bg-[#a020f0]"
          )}
          aria-hidden="true"
        />
        <div
          className={cx(
            "pointer-events-none absolute right-[10%] bottom-[10%] h-[40rem] w-[40rem] translate-x-1/2 translate-y-1/2 rounded-full blur-[160px] opacity-15",
            "bg-blue-600/50"
          )}
          aria-hidden="true"
        />
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">

          {/* Left Column (Text & Buttons) */}
          <motion.div
            className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left pt-6 lg:pt-0"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-3 rounded-full bg-white/5 px-4 py-2 ring-1 ring-white/10 backdrop-blur-md mb-8 sm:mb-10">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-300/30">
                <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,1)]" />
              </span>
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-white/90 uppercase">
                {trustText}
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-balance text-[2.5rem] font-bold leading-[1.15] tracking-tight sm:text-[3.5rem] lg:text-[4.25rem]"
            >
              <span className="text-white">{title}</span>{" "}
              {highlightText ? (
                <span className={HIGHLIGHT_GRADIENT_CLASSES}>{highlightText}</span>
              ) : null}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-8 max-w-xl text-pretty text-[17px] leading-relaxed text-white/60 sm:text-lg sm:leading-[1.8] font-medium"
            >
              {subtitle}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-12 flex w-full flex-col sm:flex-row gap-5 justify-center lg:justify-start"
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

            <motion.div variants={itemVariants} className="mt-10 flex items-center justify-center lg:justify-start gap-8 text-sm text-white/40 font-medium">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-[14px] text-emerald-400"><path d="M20 6L9 17l-5-5" /></svg>
                Safe & Secure
              </div>
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-[14px] text-emerald-400"><path d="M20 6L9 17l-5-5" /></svg>
                Fast Delivery
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column (Visual Container) */}
          <motion.div
            className="lg:col-span-6 mt-20 lg:mt-0 relative w-full max-w-[90%] mx-auto lg:max-w-none perspective-[1200px]"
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
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#a020f0]/40 to-blue-500/40 opacity-30 blur-2xl group-hover:opacity-60 transition duration-1000"></div>

              <div className="relative aspect-[16/11] sm:aspect-[4/3] overflow-hidden rounded-2xl bg-[#060A14] ring-1 ring-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
                <YouTube
                  videoId="RF2Ul0HZBcM"
                  opts={{
                    width: '100%',
                    height: '100%',
                    playerVars: {
                      autoplay: 1,
                      controls: 1,
                      modestbranding: 1,
                      rel: 0,
                    },
                  }}
                  className="absolute inset-0 z-20 w-full h-full"
                  iframeClassName="w-full h-full object-cover"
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
                    <div className="size-4 rounded-full bg-[#a020f0]/60 ring-2 ring-[#a020f0]"></div>
                  </div>
                  <div className="h-10 w-36 rounded-xl bg-black/40 backdrop-blur-md ring-1 ring-white/10 overflow-hidden relative shadow-lg">
                    <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-white/5 border-r border-white/5"></div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats Section under Hero */}
        <motion.div
          className="mt-24 lg:mt-32 w-full relative z-10"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          style={{ y: statsY }}
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { 
                id: "users", 
                prefix: "", value: 10, suffix: "K+", decimals: 0, 
                label: "Active Users", 
                icon: "👥", 
                color: "from-purple-500/20 to-fuchsia-500/20",
                glowColor: "shadow-[0_0_20px_rgba(168,85,247,0.3)]"
              },
              { 
                id: "uptime", 
                prefix: "", value: 99.9, suffix: "%", decimals: 1, 
                label: "Uptime", 
                icon: "⚡", 
                color: "from-amber-500/20 to-yellow-500/20",
                glowColor: "shadow-[0_0_20px_rgba(245,158,11,0.3)]"
              },
              { 
                id: "performance", 
                prefix: "<", value: 5, suffix: "ms", decimals: 0, 
                label: "Performance", 
                icon: "🚀", 
                color: "from-blue-500/20 to-cyan-500/20",
                glowColor: "shadow-[0_0_20px_rgba(59,130,246,0.3)]"
              },
              { 
                id: "experience", 
                prefix: "", value: 5, suffix: "+", decimals: 0, 
                label: "Years Experience", 
                icon: "🏆", 
                color: "from-emerald-500/20 to-green-500/20",
                glowColor: "shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              },
            ].map((s, index) => (
              <motion.div
                key={s.id}
                variants={itemVariants}
                whileHover="hover"
                className="relative group flex flex-col items-center justify-center p-8 text-center rounded-3xl bg-[#02050a]/40 backdrop-blur-xl border border-white/5 transition-all duration-500 hover:-translate-y-1 hover:scale-[1.03] hover:border-white/20 hover:bg-white/[0.03] hover:shadow-[0_8px_30px_rgb(255,255,255,0.04)] overflow-hidden"
              >
                {/* Inner Glow on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none" />
                
                <motion.div 
                  variants={{ hover: { scale: 1.1, y: -2 } }}
                  className={cx(
                    "mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-white/10 shadow-inner transition-all duration-500 group-hover:ring-white/20",
                    s.color,
                    "group-hover:" + s.glowColor
                  )}
                >
                  <motion.span 
                    animate={{ y: [0, -3, 0] }} 
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }}
                    className="text-2xl drop-shadow-md"
                  >
                    {s.icon}
                  </motion.span>
                </motion.div>
                
                <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white drop-shadow-sm">
                  <AnimatedCounter value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                </div>
                
                <div className="mt-3 text-sm sm:text-base font-medium text-white/50 group-hover:text-white/70 transition-colors">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
