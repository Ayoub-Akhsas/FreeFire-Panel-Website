"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function ConditionalSiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/settings")) return null;
  // Home renders footer inside LandingPageAmbient (same transparent canvas as sections)
  if (pathname === "/") return null;
  return <SiteFooter />;
}
