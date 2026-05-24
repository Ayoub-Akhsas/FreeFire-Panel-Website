import { ProductCard } from "@/components/products/ProductCard";
import { PageAmbientShell } from "@/components/layout/PageAmbientShell";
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
    <PageAmbientShell>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <section className="bg-transparent">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Products</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/70 sm:text-base">
            Browse the catalog. Data is served from Postgres via Prisma, with Redis caching on
            the list endpoint.
          </p>
        </section>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </PageAmbientShell>
  );
}
