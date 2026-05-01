"use client";

import { useMemo, useState } from "react";
import { DownloadCenterProviderContext } from "@/components/downloads/DownloadCenterContext";
import { DownloadCenterModal } from "@/components/downloads/DownloadCenterModal";

export function DownloadCenterProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  const value = useMemo(
    () => ({
      open: () => setOpen(true),
      close: () => setOpen(false),
    }),
    [],
  );

  return (
    <DownloadCenterProviderContext value={value}>
      {children}
      <DownloadCenterModal open={open} onClose={() => setOpen(false)} />
    </DownloadCenterProviderContext>
  );
}

