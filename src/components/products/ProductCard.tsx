import Image from "next/image";
import { glassCard } from "@/components/layout/PageAmbientShell";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export type ProductCardModel = {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  rating: number;
  imageUrl: string | null;
  stockQty: number;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
};

function formatPrice(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function ProductCard({ product }: { product: ProductCardModel }) {
  const inStock = product.stockQty > 0 && product.stockStatus === "IN_STOCK";
  return (
    <article
      className={cx(
        glassCard,
        "group relative overflow-hidden transition duration-300",
        "hover:border-emerald-400/20 hover:bg-white/[0.05]",
        "hover:shadow-[0_24px_60px_-30px_rgba(14,107,54,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={
            product.imageUrl ??
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80"
          }
          alt={product.title}
          fill
          className="object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div
          className={
            "absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs text-white/85 ring-1 ring-white/10"
          }
        >
          <span className={"inline-block size-1.5 rounded-full " + (inStock ? "bg-emerald-300" : "bg-rose-300")} />
          {inStock ? "In stock" : "Out of stock"}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold tracking-tight text-white sm:text-base">
            {product.title}
          </h3>
          <div className="shrink-0 text-sm font-semibold text-white">
            {formatPrice(product.priceCents, product.currency)}
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/70">
          {product.description ?? "Premium product with fast delivery and support."}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-white/80 ring-1 ring-white/10">
            <span className="text-amber-300">★</span>
            <span className="font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-white/55">/ 5.0</span>
          </div>
          <button
            className="rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white ring-1 ring-white/10 transition hover:bg-white/15 hover:ring-white/20 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!inStock}
          >
            {inStock ? "View" : "Unavailable"}
          </button>
        </div>
      </div>
    </article>
  );
}

