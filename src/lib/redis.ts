import Redis from "ioredis";

declare global {
  // eslint-disable-next-line no-var
  var redis: Redis | undefined;
}

function createRedis() {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  const client = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    lazyConnect: true,
  });
  client.on("error", (err) => {
    // Prevent ioredis "error" events from crashing the dev server.
    console.warn("[redis] connection error", err?.message ?? err);
  });
  return client;
}

export const redis = globalThis.redis ?? createRedis();

if (process.env.NODE_ENV !== "production") globalThis.redis = redis ?? undefined;

