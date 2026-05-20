"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Eye, ShoppingCart, Flame, Clock } from "lucide-react";

export type CarouselItem = {
  id: string;
  title: string;
  subtitle: string;
  priceText: string;
  oldPriceText?: string;
  imageSrc: string;
  badgeLeft?: string;
  badgeRight?: string;
  href: string;
  rating: number;
  discountBadge?: string;
  viewers?: number;
  stockLeft?: number;
  isHot?: boolean;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export function TrendingCarousel({ items }: { items: CarouselItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="relative w-full px-4 sm:px-6">
      <div
        className="grid w-full gap-5 pb-12 pt-4 sm:gap-6"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
        }}
      >
        {items.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="min-w-0">
            <TrendingCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}

function TrendingCard({ item }: { item: CarouselItem }) {
  return (
    <article
      className={cx(
        "group relative flex h-full flex-col overflow-hidden rounded-[24px] bg-[#050914] ring-1 ring-white/10 backdrop-blur-xl",
        "transition-all duration-500 will-change-transform",
        "hover:-translate-y-2 hover:ring-white/20 hover:shadow-[0_20px_40px_-15px_rgba(14,107,54,0.3)]",
      )}
    >
      {/* Floating Gradient Glow behind card content */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,107,54,0.15),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {/* Top Image Section */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/5">
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          className="object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-[1.08] group-hover:opacity-100"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Overlay subtle gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-transparent to-transparent opacity-90" />

        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
          {item.isHot ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-2.5 py-1 text-[11px] font-medium text-orange-400 ring-1 ring-orange-500/30 backdrop-blur-md shadow-lg">
              <Flame className="size-3" />
              Hot
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-1 text-[11px] font-medium text-blue-400 ring-1 ring-blue-500/30 backdrop-blur-md shadow-lg">
              <span className="size-1.5 rounded-full bg-blue-400" />
              Trending
            </span>
          )}
          {item.discountBadge && (
            <span className="inline-flex items-center rounded-full bg-[#0e6b36]/20 px-2.5 py-1 text-[11px] font-medium text-[#b8f0d0] ring-1 ring-[#0e6b36]/30 backdrop-blur-md shadow-lg">
              {item.discountBadge}
            </span>
          )}
        </div>

        {/* Pro Interactive Icons on Hover */}
        <div className="absolute right-3 top-3 z-10 flex translate-x-4 flex-col gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full bg-[#02050a]/60 text-white/80 ring-1 ring-white/20 backdrop-blur-md transition-all hover:scale-110 hover:bg-white/10 hover:text-white"
          >
            <Heart className="size-4" />
          </button>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full bg-[#02050a]/60 text-white/80 ring-1 ring-white/20 backdrop-blur-md transition-all hover:scale-110 hover:bg-white/10 hover:text-white"
          >
            <Eye className="size-4" />
          </button>
        </div>
      </div>

      {/* Info Section */}
      <div className="relative z-10 flex flex-grow flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="line-clamp-1 text-[17px] font-semibold tracking-tight text-white">{item.title}</h3>
            <p className="mt-1 text-xs text-white/50">{item.subtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-white/5 px-2 py-1 ring-1 ring-white/10">
            <span className="text-[11px] font-medium text-white/90">{item.rating.toFixed(1)}</span>
            <span className="text-[10px]">⭐</span>
          </div>
        </div>

        {/* Live Activity & Stock Urgency */}
        <div className="mt-4 flex flex-col gap-2.5">
          {item.viewers && (
            <div className="flex items-center gap-2 text-[11px] text-white/60">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {item.viewers} people are viewing this
            </div>
          )}
          {item.stockLeft !== undefined && item.stockLeft < 10 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-orange-400/90">
                <span>Only {item.stockLeft} left in stock</span>
                <Clock className="size-3" />
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(item.stockLeft / 10) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/5 pt-4">
          <div className="flex flex-col">
            {item.oldPriceText && (
              <span className="mb-0.5 text-[11px] text-white/40 line-through decoration-white/20">
                {item.oldPriceText}
              </span>
            )}
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold tracking-tight text-white">{item.priceText}</span>
            </div>
          </div>

          <Link
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              "flex size-[42px] items-center justify-center rounded-full bg-[#0e6b36] text-white",
              "ring-1 ring-white/10 transition-all duration-300 shadow-[0_8px_24px_-6px_rgba(14,107,54,0.55)]",
              "hover:scale-110 hover:bg-[#14b34d] hover:ring-white/30",
            )}
          >
            <ShoppingCart className="size-[18px] translate-x-[-1px]" />
          </Link>
        </div>
      </div>
    </article>
  );
}
