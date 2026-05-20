/**
 * One-time / manual: set canonical sortOrder for built-in Download Center keys only.
 * Does not touch url, fileName, descriptions, version, isActive, etc.
 *
 * Usage: npx tsx scripts/fix-download-sort-orders.ts
 */
import { prisma } from "../src/lib/prisma";

const CANONICAL_SORT_BY_KEY: Record<string, number> = {
  "drivers-requirements": 1,
  "free-fire-normal-ob53": 2,
  "free-fire-india": 3,
  "free-fire-beta-tela": 4,
  "bluestacks-522": 5,
  "prime-storm-panel": 6,
  "prime-storm-bypass-uid": 7,
};

async function main() {
  for (const [key, sortOrder] of Object.entries(CANONICAL_SORT_BY_KEY)) {
    const result = await prisma.downloadItem.updateMany({
      where: { key },
      data: { sortOrder },
    });
    console.log(`key=${key} sortOrder=${sortOrder} rows=${result.count}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
