"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function ConditionalSiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/settings")) return null;
  return <SiteFooter />;
}
