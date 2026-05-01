import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/sessionUser";
import { prisma } from "@/lib/prisma";

function formatBytes(bytes: number | null) {
  if (!bytes || bytes <= 0) return null;
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function iconSrcForKey(key: string): string | null {
  if (key === "drivers-requirements") return "/download-icons/csharp.png";
  if (key === "free-fire-normal-ob53") return "/download-icons/freefire.png";
  if (key === "free-fire-india") return "/download-icons/freefire.png";
  if (key === "free-fire-beta-tela") return "/download-icons/freefire.png";
  if (key === "bluestacks-522") return "/download-icons/bluestacks.png";
  if (key === "prime-storm-panel") return "/download-icons/prime-storm.png";
  return null;
}

function IconFallback(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" />
    </svg>
  );
}

function ItemIcon({ itemKey, title }: { itemKey: string; title: string }) {
  const src = iconSrcForKey(itemKey);
  return (
    <span
      className="inline-flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_24px_-12px_rgba(160,32,240,0.55)] ring-1 ring-white/5"
      aria-hidden
      title={title}
    >
      {src ? <img src={src} alt="" className="size-8 object-contain" draggable={false} /> : <IconFallback className="size-4 text-white/75" />}
    </span>
  );
}

export default async function ProfileDownloadsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/");
  if (user.role !== "OWNER") redirect("/");

  const items = await prisma.downloadItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    select: {
      id: true,
      key: true,
      title: true,
      description: true,
      type: true,
      url: true,
      fileName: true,
      fileSize: true,
      version: true,
      lastUpdated: true,
      isActive: true,
    },
  });

  return (
    <div className="p-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-white">Downloads</h1>
          <p className="text-sm text-white/55">OWNER-only quick access to Download Center items.</p>
        </div>

        <div className="mt-6 grid gap-4">
          {items.map((it) => {
            const available = Boolean(it.url);
            const updated = it.lastUpdated ? it.lastUpdated.toLocaleDateString() : "—";
            const size = formatBytes(it.fileSize);
            const versionAllowed = it.key === "prime-storm-panel" || it.key === "bluestacks-522";

            return (
              <div
                key={it.id}
                className="rounded-2xl border border-white/10 bg-[#0a0f18]/70 p-4 shadow-[0_20px_60px_-16px_rgba(0,0,0,0.75)] ring-1 ring-white/5 backdrop-blur-xl"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <ItemIcon itemKey={it.key} title={it.title} />
                      <p className="text-sm font-semibold text-white">{it.title}</p>
                      <span className="rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] font-semibold text-white/70">
                        {it.type === "EXTERNAL_LINK" ? "External Link" : "Direct File"}
                      </span>
                      {versionAllowed && it.version ? (
                        <span className="rounded-full bg-[#a020f0]/15 px-2 py-0.5 text-[11px] font-semibold text-[#d7a6ff]">
                          v{it.version}
                        </span>
                      ) : null}
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${it.isActive ? "bg-[#a020f0]/15 text-[#d7a6ff]" : "bg-white/5 text-white/50"}`}>
                        {it.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/55">{it.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-white/45">
                      <span>Updated {updated}</span>
                      {it.fileName ? <span className="truncate">File: {it.fileName}</span> : null}
                      {size ? <span>Size: {size}</span> : null}
                    </div>
                  </div>

                  <a
                    href={it.url ?? "#"}
                    target={it.type === "EXTERNAL_LINK" ? "_blank" : "_blank"}
                    rel={it.type === "EXTERNAL_LINK" ? "noopener noreferrer" : undefined}
                    aria-disabled={!available}
                    className={
                      available
                        ? "inline-flex items-center justify-center gap-2 rounded-xl bg-[#a020f0] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(160,32,240,0.65)] transition hover:bg-[#b04cff]"
                        : "inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/35"
                    }
                    onClick={(e) => {
                      if (!available) e.preventDefault();
                    }}
                  >
                    {available ? "Download" : "Not available"}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

