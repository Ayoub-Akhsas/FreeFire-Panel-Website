export default function Loading() {
  return (
    <main className="min-h-screen bg-[#050913] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-16 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-3 h-5 w-[28rem] max-w-full animate-pulse rounded bg-white/10" />

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10"
            >
              <div className="aspect-[16/10] animate-pulse bg-white/10" />
              <div className="p-4">
                <div className="h-5 w-2/3 animate-pulse rounded bg-white/10" />
                <div className="mt-3 h-4 w-full animate-pulse rounded bg-white/10" />
                <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-white/10" />
                <div className="mt-4 h-9 w-28 animate-pulse rounded-full bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

