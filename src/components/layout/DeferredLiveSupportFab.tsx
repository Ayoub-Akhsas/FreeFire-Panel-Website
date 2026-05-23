"use client";

import dynamic from "next/dynamic";

const LiveSupportFab = dynamic(
  () => import("@/components/support/LiveSupportFab").then((mod) => mod.LiveSupportFab),
  { ssr: false },
);

export function DeferredLiveSupportFab({ openTicketHref }: { openTicketHref: string }) {
  return <LiveSupportFab openTicketHref={openTicketHref} />;
}
