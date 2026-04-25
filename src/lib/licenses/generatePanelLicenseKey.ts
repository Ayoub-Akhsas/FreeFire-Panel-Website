import { randomBytes } from "crypto";
import {
  DEFAULT_LICENSE_KEY_FORMAT,
  type LicenseKeyFormatOptions,
} from "@/lib/licenseKeyGenerator";

const CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Server-only license key generator (cryptographically strong segments).
 */
export function generatePanelLicenseKey(format: Partial<LicenseKeyFormatOptions> = {}): string {
  const f = { ...DEFAULT_LICENSE_KEY_FORMAT, ...format };
  const segments = [f.prefix.trim() || "KEY"];
  const count = Math.max(1, Math.min(16, f.segmentCount));
  const segLen = Math.max(2, Math.min(12, f.segmentLength));
  for (let i = 0; i < count; i += 1) {
    const buf = randomBytes(segLen);
    let s = "";
    for (let j = 0; j < segLen; j += 1) {
      s += CHARSET[buf[j]! % CHARSET.length] ?? "X";
    }
    segments.push(s);
  }
  const raw = segments.join(f.separator);
  return f.uppercase ? raw.toUpperCase() : raw;
}
