import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

function getLogoVersion(): string {
  try {
    const logoPath = path.join(process.cwd(), "public", "logo-v2.png");
    return String(Math.floor(fs.statSync(logoPath).mtimeMs));
  } catch {
    return "0";
  }
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_LOGO_VERSION: getLogoVersion(),
  },
  output: "standalone",
  experimental: {
    /** Allow large multipart uploads (default is 10MB in Next.js 16). */
    proxyClientMaxBodySize: "100mb",
    serverActions: {
      bodySizeLimit: "100mb",
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Catch-all for every file under /public (root + subdirs).
    // Omit `search` so any cache-buster (?v=...) is allowed on all local images.
    localPatterns: [{ pathname: "/**" }],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.cloudfront.net" },
      { protocol: "https", hostname: "**.imgix.net" },
      { protocol: "https", hostname: "**.blob.vercel-storage.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
};

export default nextConfig;
