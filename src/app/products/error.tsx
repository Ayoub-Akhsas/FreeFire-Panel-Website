"use client";

import { PageAmbientShell, glassCard } from "@/components/layout/PageAmbientShell";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageAmbientShell>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <div className={cx(glassCard, "p-6")}>
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-white/70">{error.message}</p>
          <button
            onClick={reset}
            className="mt-4 rounded-full bg-white/[0.06] px-5 py-2 text-sm font-medium ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20"
          >
            Try again
          </button>
        </div>
      </div>
    </PageAmbientShell>
  );
}
