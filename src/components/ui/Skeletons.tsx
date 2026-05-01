"use client";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

const pulse = "animate-pulse rounded-lg bg-white/[0.06]";

export function SkeletonLine({ className }: { className?: string }) {
  return <div className={cx(pulse, "h-4 w-3/4", className)} />;
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cx(pulse, "h-20 w-full rounded-xl", className)} />;
}

export function SkeletonTableRows({ columns = 6, rows = 4 }: { columns?: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-white/[0.06] last:border-0">
          {Array.from({ length: columns }).map((__, j) => (
            <td key={j} className="px-5 py-4">
              <div className={cx(pulse, "h-4", j === 0 ? "w-16" : "w-3/4")} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cx("rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5", className)}>
      <div className="flex items-center gap-3">
        <div className={cx(pulse, "size-10 rounded-full")} />
        <div className="flex-1 space-y-2">
          <div className={cx(pulse, "h-4 w-1/3")} />
          <div className={cx(pulse, "h-3 w-1/2")} />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className={cx(pulse, "h-3 w-full")} />
        <div className={cx(pulse, "h-3 w-5/6")} />
        <div className={cx(pulse, "h-3 w-2/3")} />
      </div>
    </div>
  );
}

export function SkeletonList({ items = 5, className }: { items?: number; className?: string }) {
  return (
    <div className={cx("space-y-3", className)}>
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className={cx(pulse, "size-8 rounded-full")} />
          <div className="flex-1 space-y-1.5">
            <div className={cx(pulse, "h-3.5 w-2/5")} />
            <div className={cx(pulse, "h-3 w-3/5")} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonChat({ messages = 3 }: { messages?: number }) {
  return (
    <div className="flex flex-col gap-4 px-1">
      {Array.from({ length: messages }).map((_, i) => {
        const right = i % 2 === 1;
        return (
          <div key={i} className={cx("flex", right ? "justify-end" : "justify-start")}>
            <div className={cx("flex max-w-[70%] gap-3", right ? "flex-row-reverse" : "flex-row")}>
              <div className={cx(pulse, "size-9 shrink-0 rounded-full")} />
              <div className="flex-1 space-y-2">
                <div className={cx(pulse, "h-3 w-24")} />
                <div className={cx(pulse, "h-14 rounded-2xl", right ? "w-44" : "w-52")} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SkeletonPageHeader() {
  return (
    <div className="space-y-2">
      <div className={cx(pulse, "h-8 w-48")} />
      <div className={cx(pulse, "h-4 w-72")} />
    </div>
  );
}

export function SkeletonPermissionGrid({ groups = 4 }: { groups?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: groups }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <div className={cx(pulse, "h-4 w-24 mb-4")} />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((__, j) => (
              <div key={j} className="flex items-center justify-between">
                <div className={cx(pulse, "h-3.5 w-32")} />
                <div className={cx(pulse, "h-7 w-12 rounded-full")} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonFullPage({ embedded }: { embedded?: boolean }) {
  return (
    <div className={cx("mx-auto w-full max-w-4xl px-4 sm:px-6", embedded ? "pt-8" : "pt-24")}>
      <div className="flex items-center gap-4">
        <div className={cx(pulse, "size-12 rounded-full")} />
        <div className="space-y-2">
          <div className={cx(pulse, "h-5 w-40")} />
          <div className={cx(pulse, "h-3.5 w-56")} />
        </div>
      </div>
      <div className="mt-8 space-y-4">
        <SkeletonBlock />
        <SkeletonBlock />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-14">
      {icon ?? (
        <div className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.07]">
          <svg className="size-6 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
          </svg>
        </div>
      )}
      <p className="text-sm font-medium text-white/40">{title}</p>
      {description && <p className="text-xs text-white/25">{description}</p>}
    </div>
  );
}

export function AlertBanner({
  type,
  message,
}: {
  type: "error" | "success" | "warning";
  message: string;
}) {
  const styles = {
    error: {
      border: "border-rose-400/20",
      bg: "bg-rose-500/[0.07]",
      text: "text-rose-200",
      iconColor: "text-rose-300",
      iconBg: "bg-rose-500/15",
    },
    success: {
      border: "border-emerald-400/20",
      bg: "bg-emerald-500/[0.07]",
      text: "text-emerald-200",
      iconColor: "text-emerald-300",
      iconBg: "bg-emerald-500/15",
    },
    warning: {
      border: "border-amber-400/20",
      bg: "bg-amber-500/[0.07]",
      text: "text-amber-200",
      iconColor: "text-amber-300",
      iconBg: "bg-amber-500/15",
    },
  };
  const s = styles[type];

  return (
    <div className={cx("flex items-center gap-3 rounded-xl border px-4 py-3", s.border, s.bg)}>
      <div className={cx("flex size-7 shrink-0 items-center justify-center rounded-full", s.iconBg)}>
        {type === "error" ? (
          <svg className={cx("size-4", s.iconColor)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        ) : type === "success" ? (
          <svg className={cx("size-4", s.iconColor)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg className={cx("size-4", s.iconColor)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        )}
      </div>
      <p className={cx("text-sm", s.text)}>{message}</p>
    </div>
  );
}
