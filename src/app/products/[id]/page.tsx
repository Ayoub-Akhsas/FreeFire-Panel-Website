import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import Image from "next/image";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product || !product.active) {
    return {
      title: "Product Not Found | Prime Storm",
    };
  }

  return {
    title: `${product.title} | Prime Storm`,
    description: product.description || `Buy ${product.title} at Prime Storm.`,
    openGraph: {
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product || !product.active) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#050913] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {/* Image Section */}
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="max-h-[400px] w-full object-contain drop-shadow-2xl"
              />
            ) : (
              <div className="flex h-[300px] w-full items-center justify-center text-white/30">
                No Image Available
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-col justify-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{product.title}</h1>
            <div className="mt-5 flex items-center gap-4">
              <span className="text-2xl font-semibold text-[#0e6b36]">
                {product.currency === "USD" ? "$" : ""}
                {(product.priceCents / 100).toFixed(2)}
              </span>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${product.stockStatus === "IN_STOCK" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                {product.stockStatus === "IN_STOCK" ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {product.description && (
              <div className="mt-8">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/50">Description</h3>
                <p className="mt-3 leading-relaxed text-white/75">
                  {product.description}
                </p>
              </div>
            )}

            <div className="mt-10 flex flex-wrap gap-4">
              {product.stockStatus === "IN_STOCK" ? (
                <Button 
                  href="#"
                  variant="primary" 
                  size="md"
                >
                  Purchase Now
                </Button>
              ) : (
                <span className="inline-flex h-11 cursor-not-allowed items-center justify-center rounded-full bg-white/5 px-6 font-medium text-white/40 ring-1 ring-white/10">
                  Out of Stock
                </span>
              )}
              <Button href="/support" variant="secondary" size="md">
                Ask a Question
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
