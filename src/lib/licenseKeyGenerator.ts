/**
 * Client-side license key shape preview / fallback. Production creation uses
 * {@link generatePanelLicenseKey} on the server (`src/lib/licenses/generatePanelLicenseKey.ts`).
 */

export type LicenseKeyFormatOptions = {
  prefix: string;
  /** Number of random segments after the prefix. */
  segmentCount: number;
  segmentLength: number;
  separator: string;
  uppercase: boolean;
};

export const DEFAULT_LICENSE_KEY_FORMAT: LicenseKeyFormatOptions = {
  prefix: "FFP",
  segmentCount: 4,
  segmentLength: 4,
  separator: "-",
  uppercase: true,
};

const CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomSegment(length: number): string {
  let s = "";
  if (typeof globalThis !== "undefined" && "crypto" in globalThis && globalThis.crypto?.getRandomValues) {
    const buf = new Uint8Array(length);
    globalThis.crypto.getRandomValues(buf);
    for (let i = 0; i < length; i += 1) {
      s += CHARSET[buf[i]! % CHARSET.length] ?? "X";
    }
    return s;
  }
  for (let i = 0; i < length; i += 1) {
    s += CHARSET[Math.floor(Math.random() * CHARSET.length)] ?? "X";
  }
  return s;
}

export function generateLocalLicenseKey(format: Partial<LicenseKeyFormatOptions> = {}): string {
  const f = { ...DEFAULT_LICENSE_KEY_FORMAT, ...format };
  const segments = [f.prefix.trim() || "KEY"];
  for (let i = 0; i < Math.max(1, Math.min(16, f.segmentCount)); i += 1) {
    segments.push(randomSegment(Math.max(2, Math.min(12, f.segmentLength))));
  }
  const raw = segments.join(f.separator);
  return f.uppercase ? raw.toUpperCase() : raw;
}
