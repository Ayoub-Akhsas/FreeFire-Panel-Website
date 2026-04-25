"use client";

import { useCallback, useState } from "react";

const surface =
  "rounded-xl border border-[#30363D] bg-[#161B22]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]";

const CPP_SNIPPET = [
  "// LOCAL DEV ONLY — temporary. Replace URL with your hosted domain later.",
  "// Requires the Next.js panel (`npm run dev`) on this machine; Windows app + API must run on the same PC.",
  "",
  "#include <iostream>",
  "#include <string>",
  "// You can assume a simple HTTP function exists",
  "",
  "bool VerifyLicense(const std::string& licenseKey, const std::string& hwid) {",
  '    // http://localhost:3000/api/licenses/verify works the same as 127.0.0.1',
  '    std::string url = "http://127.0.0.1:3000/api/licenses/verify";',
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

  const onCopy = useCallback(() => {
    void navigator.clipboard.writeText(CPP_SNIPPET).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }, []);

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
          <code>{CPP_SNIPPET}</code>
        </pre>
      </div>
    </section>
  );
}
