import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet } from "@/services/cache";

const CACHE_KEY_ACTIVE = "products:list:v1:active";
const CACHE_KEY_ALL = "products:list:v1:all";
const TTL_SECONDS = 30;

export type ProductListItem = {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  rating: number;
  imageUrl: string | null;
  active: boolean;
  stockQty: number;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
  createdAt: Date;
  updatedAt: Date;
};

/** Shared list + cache used by `/api/products` and the products page (avoids server-side fetch to a relative URL). */
export async function listProducts(opts?: { includeInactive?: boolean }): Promise<ProductListItem[]> {
  const includeInactive = Boolean(opts?.includeInactive);
  const cacheKey = includeInactive ? CACHE_KEY_ALL : CACHE_KEY_ACTIVE;

  const cached = await cacheGet<ProductListItem[]>(cacheKey);
  if (cached) return cached;

  let items: ProductListItem[] = [];
  try {
    items = await prisma.product.findMany({
      where: includeInactive ? undefined : { active: true },
      select: {
        id: true,
        title: true,
        description: true,
        priceCents: true,
        currency: true,
        rating: true,
        imageUrl: true,
        active: true,
        stockQty: true,
        stockStatus: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    // If the DB isn't migrated yet, allow dev server to boot with an empty list.
    const code = (err as { code?: string })?.code;
    if (code !== "P2021" && code !== "P1001") throw err;
  }

  await cacheSet(cacheKey, items, TTL_SECONDS);
  return items;
}
