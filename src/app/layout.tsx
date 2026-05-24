import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/hero/TopNav";
import { ConditionalSiteFooter } from "@/components/layout/ConditionalSiteFooter";
import fs from "node:fs";
import path from "node:path";
import { DeferredAnalytics } from "@/components/layout/DeferredAnalytics";
import { DeferredLiveSupportFab } from "@/components/layout/DeferredLiveSupportFab";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { DownloadCenterProvider } from "@/components/downloads/DownloadCenterProvider";
import { brandFaviconSrc, brandLogoSrc } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Prime Storm",
  description: "Premium Free Fire tools with smooth performance, regular updates, and reliable support.",
  icons: {
    icon: brandFaviconSrc,
    shortcut: brandFaviconSrc,
    apple: brandFaviconSrc,
  },
  openGraph: {
    title: "Prime Storm",
    description: "Premium Free Fire tools with smooth performance, regular updates, and reliable support.",
    images: [brandLogoSrc],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prime Storm",
    description: "Premium Free Fire tools with smooth performance, regular updates, and reliable support.",
    images: [brandLogoSrc],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appDir = path.join(process.cwd(), "src", "app");
  const supportTicketPage = path.join(appDir, "support", "ticket", "page.tsx");
  const supportTicketRouteExists = fs.existsSync(supportTicketPage);
  const openTicketHref = supportTicketRouteExists ? "/support/ticket" : "/support";

  const user = await getSessionUser();
  const hideSupportFab = hasPermission(user, "tickets.view");

  return (
    <html
      lang="en"
      className="min-h-dvh bg-[#050505] antialiased"
    >
      <body className="flex min-h-dvh flex-col bg-[#050505] text-white">
        <DownloadCenterProvider>
          <TopNav />
          <div className="flex min-h-0 w-full flex-1 flex-col">{children}</div>
          <ConditionalSiteFooter />
          {hideSupportFab ? null : <DeferredLiveSupportFab openTicketHref={openTicketHref} />}
          <DeferredAnalytics />
        </DownloadCenterProvider>
      </body>
    </html>
  );
}
