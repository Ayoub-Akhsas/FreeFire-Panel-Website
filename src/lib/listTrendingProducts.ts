import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet } from "@/services/cache";
import type { ProductListItem } from "@/lib/listProducts";

export const HOME_TRENDING_CACHE_KEY = "home:trending-products:v1";

const TTL_SECONDS = 30;
const EMPTY_TTL_SECONDS = 5;
const TAKE = 10;

export async function listTrendingProducts(): Promise<ProductListItem[]> {
  const cached = await cacheGet<ProductListItem[]>(HOME_TRENDING_CACHE_KEY);
  if (cached) return cached;

  try {
    const items = await prisma.product.findMany({
      where: { active: true },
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
      take: TAKE,
    });

    // Don't cache empty lists for long (prevents "stuck empty" home on cold starts).
    await cacheSet(HOME_TRENDING_CACHE_KEY, items, items.length ? TTL_SECONDS : EMPTY_TTL_SECONDS);
    return items;
  } catch (err) {
    // If DB is temporarily unreachable during a deploy/cold start, don't cache the failure.
    const code = (err as { code?: string })?.code;
    if (code !== "P2021" && code !== "P1001") throw err;
    return [];
  }
}

