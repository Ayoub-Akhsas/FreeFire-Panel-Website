import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/hero/TopNav";
import { ConditionalSiteFooter } from "@/components/layout/ConditionalSiteFooter";
import fs from "node:fs";
import path from "node:path";
import { LiveSupportFab } from "@/components/support/LiveSupportFab";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prime Storm",
  description: "Premium gaming panels with fast delivery, secure payments, and 24/7 support.",
  icons: {
    icon: "/logo-v2.png",
    shortcut: "/logo-v2.png",
    apple: "/logo-v2.png",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#050913]">
        <TopNav />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        <ConditionalSiteFooter />
        {hideSupportFab ? null : <LiveSupportFab openTicketHref={openTicketHref} />}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
