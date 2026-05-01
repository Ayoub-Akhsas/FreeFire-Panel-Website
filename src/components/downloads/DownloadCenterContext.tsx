"use client";

import { createContext, useContext } from "react";

type DownloadCenterContextValue = {
  open: () => void;
  close: () => void;
};

const DownloadCenterContext = createContext<DownloadCenterContextValue | null>(null);

export function DownloadCenterProviderContext({ value, children }: { value: DownloadCenterContextValue; children: React.ReactNode }) {
  return <DownloadCenterContext.Provider value={value}>{children}</DownloadCenterContext.Provider>;
}

export function useDownloadCenter() {
  const ctx = useContext(DownloadCenterContext);
  if (!ctx) {
    return {
      open: () => {},
      close: () => {},
    };
  }
  return ctx;
}

