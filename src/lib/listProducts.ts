import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet } from "@/services/cache";

const CACHE_KEY = "products:list:v1";
const TTL_SECONDS = 30;

/** Shared list + cache used by `/api/products` and the products page (avoids server-side fetch to a relative URL). */
export async function listProducts(): Promise<Product[]> {
  const cached = await cacheGet<Product[]>(CACHE_KEY);
  if (cached) return cached;

  const items = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  await cacheSet(CACHE_KEY, items, TTL_SECONDS);
  return items;
}
