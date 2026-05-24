"use client";

import { PageAmbientShell, glassCard } from "@/components/layout/PageAmbientShell";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export default function TermsPage() {
  return (
    <PageAmbientShell>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <section className="mx-auto max-w-3xl bg-transparent text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Terms and Conditions</h1>
          <p className="mt-3 text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
            Please read these terms carefully before using Prime Storm.
          </p>
          <div className="terms-print-hidden mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center rounded-full bg-[#0e6b36] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0e6b36]/20 ring-1 ring-white/10 transition hover:bg-[#0a5529] hover:ring-white/20"
            >
              Export to PDF
            </button>
          </div>
        </section>

        <div className="mt-10 grid grid-cols-1 gap-6 bg-transparent lg:grid-cols-[280px_1fr] lg:gap-10">
          <aside className="terms-print-hidden lg:sticky lg:top-24">
            <div className={cx(glassCard, "p-4")}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Sections</p>
              <nav className="mt-3 grid gap-1" aria-label="Terms sections">
                {[
                  ["introduction", "1. Introduction"],
                  ["definitions", "2. Definitions"],
                  ["terms-of-sale", "3. Terms of Sale"],
                  ["intellectual-property", "4. Intellectual Property"],
                  ["responsibility", "5. Responsibility"],
                  ["account-security", "6. Account Security"],
                  ["data-protection", "7. Data Protection"],
                  ["modifications", "8. Modifications"],
                  ["governing-law", "9. Governing Law and Jurisdiction"],
                  ["contact", "10. Contact"],
                ].map(([id, label]) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="rounded-xl px-3 py-2 text-sm text-white/75 ring-1 ring-transparent transition hover:bg-white/5 hover:text-white hover:ring-white/10"
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <article className={cx(glassCard, "min-w-0 p-6 sm:p-8")}>
            <div className="prose prose-invert max-w-none prose-p:text-white/75 prose-li:text-white/75 prose-strong:text-white prose-headings:text-white prose-a:text-[#2dd474]">
              <section id="introduction" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">1. Introduction</h2>
                <p>
                  Welcome to Prime Storm, an online platform dedicated to selling digital products, activation keys, and
                  gaming tools.
                </p>
                <p>
                  By accessing and using our website (
                  <a
                    href="https://Prime.Storm.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    https://Prime.Storm.com
                  </a>
                  ), you agree to comply with these Terms and Conditions, which are governed by applicable commercial
                  and consumer protection laws.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="definitions" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">2. Definitions</h2>
                <ul>
                  <li>
                    <strong>User</strong>: Any individual or entity that accesses our website and purchases products.
                  </li>
                  <li>
                    <strong>Product(s)</strong>: Digital items offered by Prime Storm, including activation keys or
                    online services.
                  </li>
                  <li>
                    <strong>Website</strong>: The online store available at{" "}
                    <a
                      href="https://Prime.Storm.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      https://Prime.Storm.com
                    </a>
                    .
                  </li>
                </ul>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="terms-of-sale" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">3. Terms of Sale</h2>
                <h3>3.1 Purchase Process</h3>
                <p>
                  Purchases can be made directly through our website or via support tickets on Prime Storm official
                  Discord server.
                </p>
                <p>Users must provide accurate information and complete payment using the available payment methods.</p>

                <h3>3.2 Product Delivery</h3>
                <p>
                  All products are delivered digitally and instantly via secure download links or activation codes. No
                  physical shipments are made.
                </p>

                <h3>3.3 Pricing and Availability</h3>
                <p>
                  All prices are displayed in USD and may change without prior notice. Once a purchase is confirmed, the
                  price at the time of payment will be honored.
                </p>

                <h3>3.4 Cancellations and Refunds</h3>
                <p>
                  Due to the nature of digital goods, refunds are not available except in verified cases of delivery
                  error or malfunction. Users may request a replacement or exchange when applicable.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="intellectual-property" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">4. Intellectual Property</h2>
                <p>
                  All website content (including text, images, software, and branding) is the property of Complex or its
                  respective owners. Such content is protected under applicable copyright and trademark laws.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="responsibility" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">5. Responsibility</h2>
                <h3>5.1 Product Usage</h3>
                <p>
                  Users agree to use purchased products legally and for personal use only, respecting all applicable
                  terms. Redistribution, resale, or sublicensing of any product is strictly prohibited.
                </p>

                <h3>5.2 Limitation of Liability</h3>
                <p>
                  Prime Storm is not responsible for any direct or indirect damages resulting from the use of its
                  website or digital products. All usage is at the user’s own risk.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="account-security" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">6. Account Security</h2>
                <p>
                  Users are responsible for maintaining the confidentiality of their account credentials. Prime Storm is
                  not liable for unauthorized access or misuse of user accounts.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="data-protection" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">7. Data Protection</h2>
                <p>
                  Prime Storm is committed to protecting user data and ensuring confidentiality. Information collected
                  is used solely to process purchases and enhance customer experience.
                </p>
                <p>For more details, please refer to our Privacy Policy available on the website.</p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="modifications" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">8. Modifications</h2>
                <p>
                  Complex reserves the right to modify these Terms and Conditions at any time. All changes become
                  effective once published on{" "}
                  <a
                    href="https://Prime.Storm.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    https://Prime.Storm.com
                  </a>
                  . We recommend users review this document periodically.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="governing-law" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">9. Governing Law and Jurisdiction</h2>
                <p>
                  These Terms are governed by applicable commercial laws, and any disputes will be handled by the
                  competent courts of the corresponding jurisdiction.
                </p>
              </section>

              <hr className="my-8 border-white/10" />

              <section id="contact" className="scroll-mt-28">
                <h2 className="terms-neon text-[1.35em] sm:text-[1.45em]">10. Contact</h2>
                <p>For support or inquiries:</p>
                <ul>
                  <li>
                    <strong>Email</strong>: <a href="mailto:support@prime.Storm.com">support@prime.Storm.com</a>
                  </li>
                  <li>
                    <strong>Discord</strong>: Available through our official website
                  </li>
                </ul>
              </section>
            </div>
          </article>
        </div>
      </div>

      <style>{`
        .terms-neon {
          text-shadow:
            0 0 22px rgba(160, 32, 240, 0.38),
            0 0 12px rgba(192, 132, 252, 0.3),
            0 0 5px rgba(255, 255, 255, 0.14);
        }
        @media print {
          .terms-print-hidden {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
          a {
            color: #000000 !important;
            text-decoration: underline;
          }
        }
      `}</style>
    </PageAmbientShell>
  );
}

