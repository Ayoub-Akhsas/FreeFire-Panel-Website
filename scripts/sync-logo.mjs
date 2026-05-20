/**
 * Copies public/logo-v2.png to favicon + app icons (+ download panel icon).
 * Run after updating the logo: npm run sync:logo
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "public", "logo-v2.png");

if (!fs.existsSync(source)) {
  console.error("Missing public/logo-v2.png");
  process.exit(1);
}

const targets = [
  path.join(root, "public", "favicon.png"),
  path.join(root, "src", "app", "icon.png"),
  path.join(root, "src", "app", "apple-icon.png"),
  path.join(root, "public", "download-icons", "prime-storm.png"),
];

for (const target of targets) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  console.log(`Synced → ${path.relative(root, target)}`);
}

console.log("Logo sync complete. Restart the dev server to pick up the new cache version.");
