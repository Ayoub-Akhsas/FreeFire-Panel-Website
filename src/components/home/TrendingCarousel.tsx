"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Eye, ShoppingCart, ChevronLeft, ChevronRight, Flame, Clock } from "lucide-react";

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
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  return (
    <div className="relative group w-full">
      {/* Navigation Arrows */}
      <div className="absolute top-[40%] -left-4 sm:-left-6 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:block">
        <button
          onClick={scrollLeft}
          className="flex size-12 items-center justify-center rounded-full bg-[#02050a]/80 backdrop-blur-md ring-1 ring-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all hover:scale-110 shadow-lg"
        >
          <ChevronLeft className="size-6" />
        </button>
      </div>

      <div className="absolute top-[40%] -right-4 sm:-right-6 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:block">
        <button
          onClick={scrollRight}
          className="flex size-12 items-center justify-center rounded-full bg-[#02050a]/80 backdrop-blur-md ring-1 ring-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all hover:scale-110 shadow-lg"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>

      {/* Edge Gradients */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-20 bg-gradient-to-r from-[#02050a] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-20 bg-gradient-to-l from-[#02050a] to-transparent" />

      {/* Carousel Container */}
      <div
        ref={scrollContainerRef}
        className="flex w-full gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-12 pt-4 px-4 sm:px-6 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="w-[280px] sm:w-[320px] shrink-0 snap-start">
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
        "group relative flex flex-col overflow-hidden rounded-[24px] bg-[#050914] ring-1 ring-white/10 backdrop-blur-xl",
        "transition-all duration-500 will-change-transform",
        "hover:-translate-y-2 hover:ring-white/20 hover:shadow-[0_20px_40px_-15px_rgba(160,32,240,0.3)]",
      )}
    >
      {/* Floating Gradient Glow behind card content */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(160,32,240,0.15),transparent_60%)]" />

      {/* Top Image Section */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/5">
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08] opacity-80 group-hover:opacity-100"
          sizes="(max-width: 640px) 280px, 320px"
        />
        
        {/* Overlay subtle gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-transparent to-transparent opacity-90" />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-2 z-10">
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
            <span className="inline-flex items-center rounded-full bg-[#a020f0]/20 px-2.5 py-1 text-[11px] font-medium text-[#e9d5ff] ring-1 ring-[#a020f0]/30 backdrop-blur-md shadow-lg">
              {item.discountBadge}
            </span>
          )}
        </div>

        {/* Pro Interactive Icons on Hover */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10 translate-x-4 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          <button className="flex size-9 items-center justify-center rounded-full bg-[#02050a]/60 text-white/80 backdrop-blur-md ring-1 ring-white/20 hover:bg-white/10 hover:text-white hover:scale-110 transition-all">
            <Heart className="size-4" />
          </button>
          <button className="flex size-9 items-center justify-center rounded-full bg-[#02050a]/60 text-white/80 backdrop-blur-md ring-1 ring-white/20 hover:bg-white/10 hover:text-white hover:scale-110 transition-all">
            <Eye className="size-4" />
          </button>
        </div>
      </div>

      {/* Info Section */}
      <div className="flex flex-col p-5 relative z-10 flex-grow">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white text-[17px] tracking-tight line-clamp-1">{item.title}</h3>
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
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              {item.viewers} people are viewing this
            </div>
          )}
          {item.stockLeft !== undefined && item.stockLeft < 10 && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] text-orange-400/90 font-medium">
                <span>Only {item.stockLeft} left in stock</span>
                <Clock className="size-3" />
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(item.stockLeft / 10) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-end justify-between gap-3 pt-4 border-t border-white/5 mt-auto">
          <div className="flex flex-col">
            {item.oldPriceText && (
              <span className="text-[11px] text-white/40 line-through decoration-white/20 mb-0.5">
                {item.oldPriceText}
              </span>
            )}
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white tracking-tight">{item.priceText}</span>
            </div>
          </div>

          <Link
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              "flex size-[42px] items-center justify-center rounded-full bg-[#a020f0] text-white",
              "ring-1 ring-white/10 transition-all duration-300 shadow-[0_8px_24px_-6px_rgba(160,32,240,0.55)]",
              "hover:bg-[#b04cff] hover:scale-110 hover:ring-white/30",
            )}
          >
            <ShoppingCart className="size-[18px] translate-x-[-1px]" />
          </Link>
        </div>
      </div>
    </article>
  );
}
