import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { listTrendingProducts } from "@/lib/listTrendingProducts";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TrendingCarousel, type CarouselItem } from "./TrendingCarousel";

function formatPrice(cents: number, currency: string) {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export async function TrendingProducts() {
  const products = await listTrendingProducts();
  
  const items: CarouselItem[] = products.map((p, idx) => {
    // 3. Promotion Logic (-30%) randomly assigned (e.g. every 3rd item)
    const hasDiscount = idx % 3 === 0;
    const discountBadge = hasDiscount ? "-30%" : undefined;
    
    // Calculate new price if there's a discount
    const currentPriceCents = hasDiscount ? Math.round(p.priceCents * 0.7) : p.priceCents;
    const oldPriceText = hasDiscount ? formatPrice(p.priceCents, p.currency) : undefined;
    
    // 4. "Hot" Badge Logic: if discount -> Hot, else -> Trending (isHot = false uses Trending badge)
    const isHot = hasDiscount;

    // Optional SaaS effects
    const viewers = 12 + ((idx * 7) % 30);
    const stockLeft = p.stockQty > 0 && p.stockQty < 10 ? p.stockQty : (idx % 2 !== 0 ? 5 + (idx % 4) : undefined);
    
    return {
      id: p.id,
      title: p.title,
      subtitle: p.description ?? "Premium product with fast delivery and support.",
      priceText: formatPrice(currentPriceCents, p.currency),
      oldPriceText,
      imageSrc:
        p.imageUrl ??
        (idx === 0
          ? "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80"
          : "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1400&q=80"),
      // 1. Link dynamically to its real product page
      href: `/products/${p.id}`,
      // 2. Rating System: Use DB rating or default to 4.5-5.0
      rating: p.rating ?? (4.5 + ((idx * 3) % 5) * 0.1),
      isHot,
      discountBadge,
      viewers,
      stockLeft,
    };
  });

  return (
    <section className="relative text-white border-y border-white/5 bg-[#02050a] py-20 sm:py-28 overflow-hidden">
      <div className="mx-auto w-full max-w-[1400px]">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
          <div className="flex flex-col text-left">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Trending Now
            </h2>
            <p className="mt-3 max-w-2xl text-base text-white/50 sm:text-lg">
              Most popular picks chosen by our customers
            </p>
          </div>
          
          <Link 
            href="#products" 
            className="group inline-flex w-max shrink-0 items-center gap-2 rounded-full bg-white/5 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/10 transition-all hover:bg-white/10 hover:ring-white/20 shadow-lg"
          >
            See All Products
            <ArrowRight className="size-4 text-white/70 transition-transform group-hover:translate-x-1 group-hover:text-white" />
          </Link>
        </ScrollReveal>

        <ScrollReveal delay={0.2} className="relative w-full max-w-full">
          <TrendingCarousel items={items} />
        </ScrollReveal>
      </div>
    </section>
  );
}
