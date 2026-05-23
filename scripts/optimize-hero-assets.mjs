/**
 * Generates a lightweight WebP poster from the hero GIF for LCP.
 * Run: node scripts/optimize-hero-assets.mjs
 *
 * Requires: npm install -D sharp
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const gifPath = path.join(root, "public", "panneltest.gif");
const posterOut = path.join(root, "public", "hero-panel-poster.webp");

async function main() {
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.error("Install sharp first: npm install -D sharp");
    process.exit(1);
  }

  if (!fs.existsSync(gifPath)) {
    console.error("Missing public/panneltest.gif");
    process.exit(1);
  }

  await sharp(gifPath, { animated: false, page: 0 })
    .resize(1280, 720, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(posterOut);

  const kb = Math.round(fs.statSync(posterOut).size / 1024);
  console.log(`Wrote ${path.relative(root, posterOut)} (${kb} KB)`);
  console.log("Update HERO_LCP_POSTER_SRC in src/lib/performance.ts to use /hero-panel-poster.webp");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
