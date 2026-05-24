import Image from "next/image";

type Review = {
  quote: string;
  name: string;
  role: string;
  avatarSrc: string;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function Stars({ count = 5 }: { count?: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <div className="flex items-center gap-1 text-white">
      {Array.from({ length: count }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="size-4 fill-white"
        >
          <path d="M10 1.5l2.33 5.08 5.54.46-4.2 3.64 1.27 5.42L10 13.98 5.06 16.1l1.27-5.42-4.2-3.64 5.54-.46L10 1.5Z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <article
      className={cx(
        "pointer-events-auto group/review w-[340px] shrink-0 rounded-3xl p-6 sm:w-[380px]",
        "border border-white/10 bg-white/[0.05] backdrop-blur-xl",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        "transition duration-300",
        "hover:-translate-y-1 hover:border-[#0e6b36]/40 hover:bg-white/[0.07]",
        "hover:shadow-[0_18px_55px_-35px_rgba(14,107,54,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]",
      )}
    >
      <Stars />

      <p className="mt-4 text-sm leading-7 text-white/80">
        “{review.quote}”
      </p>

      <div className="mt-6 flex items-center gap-3">
        <span className="relative size-10 overflow-hidden rounded-full ring-1 ring-white/10">
          <Image
            src={review.avatarSrc}
            alt={review.name}
            fill
            className="object-cover"
            sizes="40px"
          />
        </span>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">{review.name}</div>
          <div className="text-xs text-white/60">{review.role}</div>
        </div>
      </div>
    </article>
  );
}

import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function ReviewsMarquee() {
  const reviews: Review[] = [
    {
      quote:
        "Fast delivery and clean setup. Everything worked smoothly and support replied instantly.",
      name: "Sarah Thompson",
      role: "Client",
      avatarSrc:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
    },
    {
      quote:
        "I was skeptical at first, but the automation features saved me hours. Great experience.",
      name: "Michael Chen",
      role: "Client",
      avatarSrc:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    },
    {
      quote:
        "The panel UI is beautiful and easy to use. Updates are quick after patches.",
      name: "Emily Rodriguez",
      role: "Client",
      avatarSrc:
        "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=256&q=80",
    },
    {
      quote:
        "Checkout was secure, delivery was instant, and the documentation is clear.",
      name: "Omar El Fassi",
      role: "Client",
      avatarSrc:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80",
    },
    {
      quote:
        "Super smooth experience. The team keeps improving things and it shows.",
      name: "Lina Haddad",
      role: "Client",
      avatarSrc:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=256&q=80",
    },
  ];

  const duplicated = [...reviews, ...reviews];

  return (
    <section className="relative z-10 overflow-hidden bg-transparent pt-16 text-white sm:pt-20">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Reviews
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            Real feedback from customers using Prime Storm tools and panels.
          </p>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={0.2} className="group relative mt-10 overflow-hidden pb-8 sm:pb-10">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-20 bg-gradient-to-r from-[#050505] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-20 bg-gradient-to-l from-[#050505] to-transparent" />

        <div
          className={cx(
            "flex w-max gap-6 px-4 sm:px-6",
            "[animation:reviews-marquee_40s_linear_infinite]",
            "group-hover:[animation-play-state:paused]",
          )}
        >
          {duplicated.map((r, idx) => (
            <ReviewCard key={`${r.name}-${idx}`} review={r} />
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}

