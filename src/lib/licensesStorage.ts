import { computeExpiryIso } from "@/lib/licenseExpiry";

/** Legacy single-key slot (migrated into `STORAGE_KEY` list). */
const LEGACY_AUTHLYX_LICENSE_KEY = "ffp-users-panel-authlyx-license-key";

export type LicenseVerifyResult = {
  ok: boolean;
  message: string;
  at: string;
};

export type LicenseKeySource = "explicit" | "local" | "sdk";

export type LicenseEntry = {
  id: string;
  /** AuthlyX license key (paste from dashboard). */
  key: string;
  /** How the key was obtained (SDK vs pasted vs local generator). */
  keySource?: LicenseKeySource;
  email: string | null;
  subscription: string;
  deviceLimit: number;
  unlimitedDevices: boolean;
  expiryAmount: number;
  expiryUnit: "days" | "weeks" | "months";
  freezeExpiryUntilFirstActivation: boolean;
  disableUserPanelAccess: boolean;
  note: string | null;
  createdAt: string;
  expiresAt: string | null;
  isDefault: boolean;
  lastVerify: LicenseVerifyResult | null;
};

const STORAGE_KEY = "ffp-licenses-directory-v1";

function migrateLegacyIfNeeded(): LicenseEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const legacy = localStorage.getItem(LEGACY_AUTHLYX_LICENSE_KEY)?.trim();
    if (!legacy) return [];
    const row: LicenseEntry = {
      id: `lic-${Date.now()}`,
      key: legacy,
      email: null,
      subscription: "Default",
      deviceLimit: 1,
      unlimitedDevices: false,
      expiryAmount: 1,
      expiryUnit: "days",
      freezeExpiryUntilFirstActivation: false,
      disableUserPanelAccess: false,
      note: "Migrated from previous single-key storage",
      createdAt: new Date().toISOString(),
      expiresAt: null,
      isDefault: true,
      lastVerify: null,
    };
    localStorage.removeItem(LEGACY_AUTHLYX_LICENSE_KEY);
    saveLicenses([row]);
    return [row];
  } catch {
    return [];
  }
}

function coerceUnit(u: unknown): "days" | "weeks" | "months" {
  if (u === "weeks" || u === "months") return u;
  return "days";
}

function normalizeRow(o: Record<string, unknown>, index: number): LicenseEntry | null {
  const id = typeof o.id === "string" ? o.id : `lic-${index}`;
  const key = typeof o.key === "string" ? o.key.trim() : "";
  if (!key) return null;

  const unlimitedDevices = Boolean(o.unlimitedDevices);
  const deviceLimitRaw = o.deviceLimit;
  const deviceLimit =
    typeof deviceLimitRaw === "number"
      ? deviceLimitRaw
      : unlimitedDevices
        ? -1
        : 1;

  const expiryAmount = typeof o.expiryAmount === "number" ? o.expiryAmount : 1;
  const expiryUnit = coerceUnit(o.expiryUnit);
  const freezeExpiryUntilFirstActivation = Boolean(o.freezeExpiryUntilFirstActivation);
  const subscription = typeof o.subscription === "string" ? o.subscription : "Default";

  let expiresAt: string | null = typeof o.expiresAt === "string" ? o.expiresAt : null;
  if (expiresAt === null && typeof o.expiryAmount === "number") {
    expiresAt = computeExpiryIso(expiryAmount, expiryUnit, freezeExpiryUntilFirstActivation);
  }

  let lastVerify: LicenseVerifyResult | null = null;
  if (typeof o.lastVerify === "object" && o.lastVerify !== null) {
    const v = o.lastVerify as Record<string, unknown>;
    if (typeof v.message === "string" && typeof v.at === "string") {
      lastVerify = { ok: Boolean(v.ok), message: v.message, at: v.at };
    }
  }

  let keySource: LicenseKeySource | undefined;
  if (o.keySource === "explicit" || o.keySource === "local" || o.keySource === "sdk") {
    keySource = o.keySource;
  }

  return {
    id,
    key,
    keySource,
    email: typeof o.email === "string" ? o.email : null,
    subscription,
    deviceLimit,
    unlimitedDevices,
    expiryAmount,
    expiryUnit,
    freezeExpiryUntilFirstActivation,
    disableUserPanelAccess: Boolean(o.disableUserPanelAccess),
    note: typeof o.note === "string" ? o.note : null,
    createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString(),
    expiresAt,
    isDefault: Boolean(o.isDefault),
    lastVerify,
  };
}

function normalizeList(parsed: unknown[]): LicenseEntry[] {
  return parsed
    .map((r, i) => {
      if (typeof r !== "object" || r === null) return null;
      return normalizeRow(r as Record<string, unknown>, i);
    })
    .filter((x): x is LicenseEntry => x !== null);
}

function ensureDefault(rows: LicenseEntry[]): LicenseEntry[] {
  if (rows.length === 0) return rows;
  const def = rows.find((r) => r.isDefault);
  if (def) return rows.map((r) => ({ ...r, isDefault: r.id === def.id }));
  return rows.map((r, i) => ({ ...r, isDefault: i === 0 }));
}

export function loadLicenses(): LicenseEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return migrateLegacyIfNeeded();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return ensureDefault(normalizeList(parsed));
  } catch {
    return [];
  }
}

export function saveLicenses(rows: LicenseEntry[]): void {
  if (typeof window === "undefined") return;
  const next = ensureDefault(rows);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function getPrimaryLicenseKeyForAuthlyx(): string {
  const rows = loadLicenses();
  if (rows.length === 0) {
    try {
      return localStorage.getItem(LEGACY_AUTHLYX_LICENSE_KEY)?.trim() ?? "";
    } catch {
      return "";
    }
  }
  const d = rows.find((r) => r.isDefault);
  return (d ?? rows[0]).key.trim();
}

export function isLicenseExpired(r: LicenseEntry, nowMs: number): boolean {
  if (r.freezeExpiryUntilFirstActivation && !r.expiresAt) return false;
  if (!r.expiresAt) return false;
  const t = new Date(r.expiresAt).getTime();
  if (Number.isNaN(t)) return false;
  return t < nowMs;
}
