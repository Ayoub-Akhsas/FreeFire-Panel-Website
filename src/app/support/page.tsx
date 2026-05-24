import { PageAmbientShell, glassCard } from "@/components/layout/PageAmbientShell";
import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Support | Prime Storm",
    description: "Get in touch with us for support, inquiries, or assistance.",
  };
}

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-[18px] text-white"
    >
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const inputClass = cx(
  "w-full rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white/90",
  "placeholder:text-white/40 backdrop-blur-md",
  "outline-none transition focus:border-emerald-400/30 focus:ring-2 focus:ring-emerald-500/20",
);

const labelClass = "text-[11px] font-semibold uppercase tracking-wider text-white/45";

export default function SupportPage() {
  return (
    <PageAmbientShell>
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
          <section className="bg-transparent">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
              Contact us
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Get in Touch with Us
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              We&apos;re here to help. Whether you&apos;re interested in learning more about our
              services or need support, we&apos;re happy to assist you.
            </p>

            <ul className="mt-7 grid gap-3 text-sm text-white/85">
              {[
                "Reliable Delivery",
                "Comprehensive Token & Digest",
                "Customizable Notifications",
                "Real-Time Updates",
                "Seamless Integration",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#0e6b36] shadow-[0_10px_30px_-18px_rgba(14,107,54,0.75)] ring-1 ring-white/10">
                    <CheckIcon />
                  </span>
                  <span className="font-medium">{t}</span>
                </li>
              ))}
            </ul>

            <div className={cx(glassCard, "mt-10 p-6 sm:p-7")}>
              <h2 className="text-sm font-semibold tracking-tight text-white/90">
                General Contact Info
              </h2>
              <p className="mt-2 text-sm leading-7 text-white/70">
                We&apos;re here to help. Whether you&apos;re interested in learning more about our
                services or need support, we&apos;re happy to assist you.
              </p>

              <div className="mt-5 grid gap-3 text-sm text-white/75">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-white/55">Phone</span>
                  <span className="text-right font-medium text-white/85">+2126-3711-7000</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-white/55">Email</span>
                  <span className="text-right font-medium text-white/85">
                    support@prime.storm.com
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-white/55">Location</span>
                  <span className="text-right font-medium text-white/85">
                    hay Moulay Abdallah (Ain Chok), rue 50 n°6 et n°7, Grand Casablanca
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Button href="/terms" variant="secondary" size="sm">
                  Terms
                </Button>
                <Button href="/support" variant="ghost" size="sm">
                  Open ticket
                </Button>
              </div>
            </div>
          </section>

          <section className={cx(glassCard, "p-6 sm:p-7")}>
            <form className="grid gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>First name</span>
                  <input className={cx(inputClass, "mt-2")} placeholder="Kristina" />
                </label>
                <label className="block">
                  <span className={labelClass}>Last name</span>
                  <input className={cx(inputClass, "mt-2")} placeholder="Weaver" />
                </label>
              </div>

              <label className="block">
                <span className={labelClass}>Email address</span>
                <input className={cx(inputClass, "mt-2")} placeholder="Kristina.Weaver@email.com" />
              </label>

              <label className="block">
                <span className={labelClass}>Company name</span>
                <input className={cx(inputClass, "mt-2")} placeholder="Name company" />
              </label>

              <label className="block">
                <span className={labelClass}>Which best describes you?</span>
                <select
                  className={cx(
                    inputClass,
                    "mt-2 appearance-none bg-[#050505]/80 text-white/90",
                    "[color-scheme:dark]",
                  )}
                >
                  <option value="" className="bg-[#050505] text-white">
                    Select one
                  </option>
                  <option value="client" className="bg-[#050505] text-white">
                    Client
                  </option>
                  <option value="partner" className="bg-[#050505] text-white">
                    Partner
                  </option>
                  <option value="reseller" className="bg-[#050505] text-white">
                    Reseller
                  </option>
                </select>
              </label>

              <label className="block">
                <span className={labelClass}>Message</span>
                <textarea
                  className={cx(
                    "mt-2 w-full rounded-3xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white/90",
                    "placeholder:text-white/40 backdrop-blur-md outline-none transition",
                    "focus:border-emerald-400/30 focus:ring-2 focus:ring-emerald-500/20",
                    "min-h-[140px] resize-none",
                  )}
                  placeholder="Write your message..."
                />
              </label>

              <label className="flex items-start gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  className="mt-1 size-4 rounded border-white/20 bg-black/60 accent-[#0e6b36]"
                />
                <span>
                  I agree to Prime Storm{" "}
                  <a className="font-semibold text-white hover:underline" href="/terms">
                    Terms of Use
                  </a>{" "}
                  and{" "}
                  <a
                    className="font-semibold text-white hover:underline"
                    href="/terms#data-protection"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              <div className="mt-1 flex items-center justify-end">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full bg-[#0e6b36] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(14,107,54,0.65)] transition hover:bg-[#14b34d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  Submit
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </PageAmbientShell>
  );
}
