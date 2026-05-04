import { ProductCard } from "@/components/products/ProductCard";
import { listProducts } from "@/lib/listProducts";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Products | Prime Storm",
    description: "Browse our catalog of premium gaming panels and tools.",
  };
}

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const items = await listProducts();

  return (
    <main className="min-h-screen bg-[#050913] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Products
          </h1>
          <p className="max-w-2xl text-sm text-white/70 sm:text-base">
            Browse the catalog. Data is served from Postgres via Prisma, with Redis
            caching on the list endpoint.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </main>
  );
}

