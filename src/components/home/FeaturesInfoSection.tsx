import { ScrollReveal } from "@/components/ui/ScrollReveal";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="10" className="fill-[#0e6b36]" />
      <path
        d="M8 12.5l2.5 2.5 5-5"
        className="stroke-white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const checklist = [
  "Secure and reliable with protection against blacklisting.",
  "Includes essentials like ESP, AI Aimbot, and more.",
  "Instant delivery & easy setup",
  "24/7 support & regular updates",
];

const whyItems = [
  {
    title: "Cheap Services",
    body: "Affordable panel compared to others, with multiple payment methods available.",
  },
  {
    title: "Anti Blacklist",
    body: "Play Ranked and Clash Squad with confidence, without worrying about blacklisting.",
  },
  {
    title: "Regular updates",
    body: "Live updates — no need to download the panel every time.",
  },
];

export function FeaturesInfoSection() {
  return (
    <section id="features" className="relative z-10 bg-transparent text-white">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-5 lg:gap-14 lg:items-start">
          <ScrollReveal className="lg:col-span-3">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              #1 Premium Undetected FF Panel{" "}
              <span className="text-white">Play Like a Pro</span>
            </h2>

            <p className="mt-6 text-pretty text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Get access to a premium{" "}
              <strong className="font-semibold text-white/95">Free Fire gaming panel</strong> built for performance and security.{" "}
              <strong className="font-semibold text-white/95">Prime Storm</strong> focuses on smooth gameplay, safe account management, and tools designed for players who want fun and results without worrying about bans or cheats.
            </p>
            <p className="mt-4 text-pretty text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Whether you need a{" "}
              <strong className="font-semibold text-white/95">cheat-free experience</strong> or extra safety with a secure account, everything is structured so you can go from setup to action in minutes.{" "}
            </p>

            <ul className="mt-10 space-y-4">
              {checklist.map((line) => (
                <li key={line} className="flex gap-3 text-sm text-white/85 sm:text-base">
                  <CheckIcon className="mt-0.5 size-6 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          <ScrollReveal delay={0.2} className="lg:col-span-2">
            <div
              className={cx(
                "rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-7",
                "ring-1 ring-white/5 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.85)]",
              )}
            >
              <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
                Why choose our panel?
              </h3>

              <div className="mt-6 space-y-4">
                {whyItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/5 bg-black/30 px-4 py-3.5"
                  >
                    <div className="font-semibold text-white">{item.title}</div>
                    <p className="mt-1.5 text-sm leading-6 text-white/60">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
