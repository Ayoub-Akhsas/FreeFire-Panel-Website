"use client";

import { useCallback, useMemo, useState } from "react";

const surface =
  "rounded-xl border border-[#30363D] bg-[#161B22]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]";

/** Placeholder when `NEXT_PUBLIC_APP_URL` is unset or still points at local dev. */
const PLACEHOLDER_VERIFY_ORIGIN = "https://YOUR-DOMAIN.com";

/**
 * Resolves `POST .../api/licenses/verify` for the C++ snippet.
 * Uses `NEXT_PUBLIC_APP_URL` when set to a non-local URL (e.g. Vercel / custom domain).
 */
function resolveLicenseVerifyUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  if (!raw) {
    return `${PLACEHOLDER_VERIFY_ORIGIN}/api/licenses/verify`;
  }
  const lower = raw.toLowerCase();
  if (lower.includes("localhost") || lower.includes("127.0.0.1")) {
    return `${PLACEHOLDER_VERIFY_ORIGIN}/api/licenses/verify`;
  }
  const base = raw.replace(/\/+$/, "");
  return `${base}/api/licenses/verify`;
}

function escapeForCppStringLiteral(url: string): string {
  return url.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function buildCppSnippet(verifyUrl: string): string {
  const urlLiteral = escapeForCppStringLiteral(verifyUrl);
  return [
    "// Production API endpoint — do not use localhost in release builds.",
    "",
    "#include <iostream>",
    "#include <string>",
    "// You can assume a simple HTTP function exists",
    "",
    "bool VerifyLicense(const std::string& licenseKey, const std::string& hwid) {",
    `    std::string url = "${urlLiteral}";`,
    "",
    "    // pseudo request (replace with real HTTP later)",
    "    std::string response = HttpPost(url, {",
    '        {"licenseKey", licenseKey},',
    '        {"hwid", hwid}',
    "    });",
    "",
    '    return response.contains("\\"valid\\":true");',
    "}",
    "",
    "int main() {",
    '    std::string key = "ENTER_LICENSE_KEY";',
    '    std::string hwid = "DEVICE_ID";',
    "",
    "    if (VerifyLicense(key, hwid)) {",
    '        std::cout << "Access granted\\n";',
    "    } else {",
    '        std::cout << "Access denied\\n";',
    "    }",
    "",
    "    return 0;",
    "}",
  ].join("\n");
}

function IconClipboard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
      />
    </svg>
  );
}

function IconCheck(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function LicenseIntegrationSnippet() {
  const [copied, setCopied] = useState(false);

  const cppSnippet = useMemo(() => buildCppSnippet(resolveLicenseVerifyUrl()), []);

  const onCopy = useCallback(() => {
    void navigator.clipboard.writeText(cppSnippet).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }, [cppSnippet]);

  return (
    <section className={`mt-8 ${surface}`} aria-label="SDK snippet">
      <div className="overflow-hidden rounded-xl">
        <div className="flex items-center justify-between gap-2 border-b border-[#30363D]/80 px-3 py-2 sm:px-4">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-white/45">C++</span>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#30363D] bg-[#161B22] px-2.5 py-1 text-[11px] font-medium text-[#38BDF8]/95 transition hover:bg-[#21262d]"
          >
            {copied ? (
              <>
                <IconCheck className="size-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <IconClipboard className="size-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto whitespace-pre p-3 text-[11px] leading-relaxed text-white/90 sm:p-4 [tab-size:2]">
          <code>{cppSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
