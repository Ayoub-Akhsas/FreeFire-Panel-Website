import Image from "next/image";
import Link from "next/link";
import type { ProductListItem } from "@/lib/listProducts";
import { listTrendingProducts } from "@/lib/listTrendingProducts";

type TrendingProduct = {
  id: string;
  title: string;
  subtitle: string;
  priceText: string;
  imageSrc: string;
  badgeLeft?: string;
  badgeRight?: string;
  href: string;
};

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function IconSpark(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M12 2l1.2 4.4L18 8l-4.8 1.6L12 14l-1.2-4.4L6 8l4.8-1.6L12 2Z" />
      <path d="M5 13l.7 2.6L9 16.7l-2.3.8L5 20l-.7-2.5L2 16.7l2.3-.1L5 13Z" />
      <path d="M19 14l.7 2.6L23 17.7l-2.3.8L19 21l-.7-2.5-2.3-.8 2.3-.1L19 14Z" />
    </svg>
  );
}

function IconBuy(props: React.SVGProps<SVGSVGElement>) {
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

function TrendingCard({ item, featured = false }: { item: TrendingProduct; featured?: boolean }) {
  return (
    <article
      className={cx(
        "group relative overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10 backdrop-blur",
        "transition duration-300 will-change-transform",
        "hover:-translate-y-1.5 hover:scale-[1.01] hover:ring-white/20",
        "hover:shadow-[0_28px_70px_-40px_rgba(160,32,240,0.65)]",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition before:duration-300",
        "before:bg-[radial-gradient(800px_circle_at_50%_40%,rgba(160,32,240,0.22),transparent_55%)] group-hover:before:opacity-100",
        featured ? "md:scale-[1.03]" : undefined,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          className="object-cover opacity-90 transition duration-500 group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          {item.badgeLeft ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/10">
              <IconSpark className="size-3.5 text-[#e9d5ff]" />
              {item.badgeLeft}
            </span>
          ) : null}
          {item.badgeRight ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-emerald-200 ring-1 ring-emerald-300/25">
              <span className="inline-block size-1.5 rounded-full bg-emerald-300" />
              {item.badgeRight}
            </span>
          ) : null}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-base font-semibold tracking-tight text-white sm:text-lg">
          {item.title}
        </h3>
        <p className="mt-1 text-xs text-white/70 sm:text-sm">{item.subtitle}</p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] text-white/55">Starting at</span>
            <span className="text-sm font-semibold text-white">{item.priceText}</span>
          </div>

          <Link
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              "inline-flex items-center gap-2 rounded-full bg-[#a020f0] px-4 py-2 text-xs font-medium text-white",
              "ring-1 ring-white/10 transition shadow-[0_8px_24px_-6px_rgba(160,32,240,0.55)]",
              "hover:bg-[#b04cff] hover:ring-white/20",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a020f0]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
            )}
          >
            <IconBuy className="size-[16px]" />
            Buy Now
          </Link>
        </div>
      </div>
    </article>
  );
}

function formatPrice(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export async function TrendingProducts() {
  const products: ProductListItem[] = await listTrendingProducts();
  const items: TrendingProduct[] = products.map((p, idx) => ({
    id: p.id,
    title: p.title,
    subtitle: p.description ?? "Premium product with fast delivery and support.",
    priceText: formatPrice(p.priceCents, p.currency),
    imageSrc:
      p.imageUrl ??
      (idx === 0
        ? "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80"
        : "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1400&q=80"),
    badgeLeft: "Popular",
    badgeRight: p.stockQty > 0 && p.stockStatus === "IN_STOCK" ? "IN STOCK" : "OUT OF STOCK",
    href: "https://discord.gg/3CNuaDKK8q",
  }));

  const duplicated = items.length > 1 ? [...items, ...items] : items;

  return (
    <section className="relative text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-16 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Trending Products
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-white/65 sm:text-base">
            Our best-selling tools trusted by thousands
          </p>
        </div>

        <div className="group relative mt-10 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-black/55 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-black/55 to-transparent" />

          <div
            className={cx(
              "flex w-max gap-6 px-4 sm:px-6",
              items.length > 1 ? "[animation:reviews-marquee_40s_linear_infinite]" : undefined,
              "group-hover:[animation-play-state:paused]",
            )}
            aria-label="Trending products marquee"
          >
            {duplicated.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="w-[340px] shrink-0 sm:w-[380px] lg:w-[520px]">
                <TrendingCard item={item} featured />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

