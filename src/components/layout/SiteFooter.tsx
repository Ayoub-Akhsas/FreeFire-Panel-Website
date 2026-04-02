import Image from "next/image";
import Link from "next/link";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function DotLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-start gap-2 text-sm text-white/65 transition hover:text-white"
    >
      <span className="mt-2 size-1 shrink-0 rounded-full bg-white/35" aria-hidden />
      <span>{children}</span>
    </Link>
  );
}

function IconDiscordMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function IconTelegram(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

const categories = [
  { label: "All products", href: "/products" },
  { label: "Free Fire", href: "/products" },
  { label: "HWID spoofer", href: "/products" },
  { label: "Complex & BOT", href: "/products" },
];

const support = [
  { label: "Help center", href: "/support" },
  { label: "Contact us", href: "/support" },
  { label: "Status page", href: "/status" },
];

const legal = [
  { label: "Terms of service", href: "/terms" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Refund policy", href: "/refunds" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#020308] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
          <div className="max-w-md shrink-0">
            <Link href="/" className="inline-flex items-center gap-2" aria-label="Prime Storm home">
              <span className="relative block size-14">
                <Image
                  src="/logo.png"
                  alt=""
                  fill
                  className="object-contain"
                  sizes="56px"
                />
              </span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-white/65">
              The #1 trusted provider for premium gaming panels, HWID tools, and undetected
              software. Serving 6,000+ satisfied customers worldwide.
            </p>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                "mt-6 flex w-full max-w-sm items-center gap-4 rounded-2xl bg-[#a020f0] px-4 py-3.5",
                "text-white shadow-lg shadow-[#a020f0]/35 transition hover:brightness-110",
              )}
            >
              <IconDiscordMark className="size-8 shrink-0 text-white" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                <span className="text-base font-semibold">Discord</span>
                <span className="text-xs text-white/85">0 members online</span>
              </div>
            </a>
            <div className="mt-4 flex gap-2">
              <a
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10 transition hover:bg-white/10"
                aria-label="Discord"
              >
                <IconDiscordMark className="size-5 text-white/90" />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-10 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10 transition hover:bg-white/10"
                aria-label="Telegram"
              >
                <IconTelegram className="size-5 text-[#d8b4fe]" />
              </a>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
                Categories
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {categories.map((item) => (
                  <li key={item.href + item.label}>
                    <DotLink href={item.href}>{item.label}</DotLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
                Support
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {support.map((item) => (
                  <li key={item.label}>
                    <DotLink href={item.href}>{item.label}</DotLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
                Legal
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {legal.map((item) => (
                  <li key={item.label}>
                    <DotLink href={item.href}>{item.label}</DotLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/90">
                Community
              </h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm">
                <li className="font-semibold text-white">Prime Storm</li>
                <li>
                  <Link href="/products" className="text-white/65 transition hover:text-white">
                    Premium gaming tools
                  </Link>
                </li>
                <li>
                  <a
                    href="https://discord.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/65 transition hover:text-white"
                  >
                    Discord server
                  </a>
                </li>
                <li>
                  <a
                    href="https://telegram.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/65 transition hover:text-white"
                  >
                    Telegram channel
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <span className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            All systems operational
          </div>
          <p className="text-center text-sm text-white/50 sm:text-right">
            © {new Date().getFullYear()} Prime Storm. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
