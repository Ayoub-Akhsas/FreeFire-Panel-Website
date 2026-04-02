import { redis } from "@/lib/redis";

type Json = unknown;

export async function cacheGet<T = Json>(key: string): Promise<T | null> {
  if (!redis) return null;
  const raw = await redis.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: Json,
  ttlSeconds: number,
): Promise<void> {
  if (!redis) return;
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
}

export async function cacheDel(prefixOrKey: string): Promise<void> {
  if (!redis) return;
  const exact = await redis.del(prefixOrKey);
  if (exact > 0) return;

  // Best-effort prefix invalidation
  const stream = redis.scanStream({ match: `${prefixOrKey}*`, count: 200 });
  const keys: string[] = [];
  await new Promise<void>((resolve, reject) => {
    stream.on("data", (resultKeys: string[]) => keys.push(...resultKeys));
    stream.on("end", resolve);
    stream.on("error", reject);
  });
  if (keys.length) await redis.del(...keys);
}

