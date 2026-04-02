"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#050913] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-16 sm:px-6">
        <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-white/70">{error.message}</p>
          <button
            onClick={reset}
            className="mt-4 rounded-full bg-white/10 px-5 py-2 text-sm font-medium ring-1 ring-white/10 transition hover:bg-white/15 hover:ring-white/20"
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}

