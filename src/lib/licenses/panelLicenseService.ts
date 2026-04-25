import type { PanelLicense } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { computeExpiryIso, addExpiryFrom, type ExpiryUnit } from "@/lib/licenseExpiry";
import { generatePanelLicenseKey } from "@/lib/licenses/generatePanelLicenseKey";
import type { LicenseKeyFormatOptions } from "@/lib/licenseKeyGenerator";
import type { LicenseEntry } from "@/lib/licensesStorage";

export const VERIFY_CODES = {
  NOT_FOUND: "NOT_FOUND",
  EXPIRED: "EXPIRED",
  DEVICE_LIMIT: "DEVICE_LIMIT",
  HWID_REQUIRED: "HWID_REQUIRED",
} as const;

export type VerifyErrorCode = (typeof VERIFY_CODES)[keyof typeof VERIFY_CODES];

export function normalizeLicenseKey(raw: string): string {
  return raw.trim().toUpperCase();
}

export type PanelLicensePublicResult =
  | {
      valid: true;
      licenseId: string;
      subscription: string;
      expiresAt: string | null;
      freezePending: boolean;
      deviceLimit: number;
      devicesUsed: number;
      unlimitedDevices: boolean;
      panelAccessDisabled: boolean;
      message: string;
    }
  | {
      valid: false;
      code: VerifyErrorCode;
      message: string;
    };

function isExpired(lic: PanelLicense & { devices: { id: string }[] }, now: Date): boolean {
  if (lic.freezeExpiryUntilFirstActivation && !lic.activatedAt) return false;
  if (!lic.expiresAt) return false;
  return lic.expiresAt.getTime() < now.getTime();
}

export async function createPanelLicense(input: {
  explicitKey?: string | null;
  keyFormat?: Partial<LicenseKeyFormatOptions>;
  email: string | null;
  subscription: string;
  deviceLimit: number;
  unlimitedDevices: boolean;
  expiryAmount: number;
  expiryUnit: ExpiryUnit;
  freezeExpiryUntilFirstActivation: boolean;
  disableUserPanelAccess: boolean;
  note: string | null;
}): Promise<PanelLicense> {
  const unlimited = input.unlimitedDevices || input.deviceLimit === -1;
  const deviceLimit = unlimited ? -1 : Math.max(1, Math.floor(input.deviceLimit) || 1);

  let key: string;
  const trimmedExplicit = input.explicitKey?.trim() ?? "";
  if (trimmedExplicit.length > 0) {
    key = normalizeLicenseKey(trimmedExplicit);
  } else {
    let attempts = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      key = generatePanelLicenseKey(input.keyFormat);
      const exists = await prisma.panelLicense.findUnique({ where: { key } });
      if (!exists) break;
      attempts += 1;
      if (attempts > 8) throw new Error("Could not generate a unique license key");
    }
  }

  const existing = await prisma.panelLicense.findUnique({ where: { key } });
  if (existing) {
    const err = new Error("That license key already exists");
    (err as Error & { code?: string }).code = "DUPLICATE_KEY";
    throw err;
  }

  const count = await prisma.panelLicense.count();
  const expiresAtIso = computeExpiryIso(
    input.expiryAmount,
    input.expiryUnit,
    input.freezeExpiryUntilFirstActivation,
  );
  const expiresAt = expiresAtIso ? new Date(expiresAtIso) : null;

  const keySource = trimmedExplicit.length > 0 ? "explicit" : "local";

  return prisma.panelLicense.create({
    data: {
      key,
      email: input.email?.trim() || null,
      subscription: input.subscription,
      deviceLimit,
      unlimitedDevices: unlimited,
      expiryAmount: Math.max(0, Math.floor(input.expiryAmount) || 0),
      expiryUnit: input.expiryUnit,
      freezeExpiryUntilFirstActivation: input.freezeExpiryUntilFirstActivation,
      disableUserPanelAccess: input.disableUserPanelAccess,
      note: input.note?.trim() || null,
      expiresAt,
      isDefault: count === 0,
      keySource,
    },
  });
}

export async function verifyPanelLicense(input: {
  licenseKey: string;
  hwid?: string | null;
  dryRun?: boolean;
}): Promise<PanelLicensePublicResult> {
  const key = normalizeLicenseKey(input.licenseKey);
  if (!key) {
    return { valid: false, code: VERIFY_CODES.NOT_FOUND, message: "Missing license key" };
  }

  const now = new Date();
  const hwidRaw = input.hwid?.trim() ?? "";

  if (input.dryRun) {
    const lic = await prisma.panelLicense.findUnique({
      where: { key },
      include: { devices: true },
    });
    if (!lic) {
      return { valid: false, code: VERIFY_CODES.NOT_FOUND, message: "Unknown license key" };
    }
    if (isExpired(lic, now)) {
      return { valid: false, code: VERIFY_CODES.EXPIRED, message: "License has expired" };
    }
    return {
      valid: true,
      licenseId: lic.id,
      subscription: lic.subscription,
      expiresAt: lic.expiresAt?.toISOString() ?? null,
      freezePending: Boolean(lic.freezeExpiryUntilFirstActivation && !lic.activatedAt),
      deviceLimit: lic.unlimitedDevices ? -1 : lic.deviceLimit,
      devicesUsed: lic.devices.length,
      unlimitedDevices: lic.unlimitedDevices,
      panelAccessDisabled: lic.disableUserPanelAccess,
      message: "OK",
    };
  }

  if (!hwidRaw) {
    return { valid: false, code: VERIFY_CODES.HWID_REQUIRED, message: "Hardware ID is required" };
  }

  return prisma.$transaction(async (tx) => {
    const lic = await tx.panelLicense.findUnique({
      where: { key },
      include: { devices: true },
    });
    if (!lic) {
      return { valid: false, code: VERIFY_CODES.NOT_FOUND, message: "Unknown license key" } as const;
    }

    if (!lic.freezeExpiryUntilFirstActivation && lic.expiresAt && lic.expiresAt.getTime() < now.getTime()) {
      return { valid: false, code: VERIFY_CODES.EXPIRED, message: "License has expired" } as const;
    }
    if (
      lic.freezeExpiryUntilFirstActivation &&
      lic.activatedAt &&
      lic.expiresAt &&
      lic.expiresAt.getTime() < now.getTime()
    ) {
      return { valid: false, code: VERIFY_CODES.EXPIRED, message: "License has expired" } as const;
    }

    let expiresAt = lic.expiresAt;
    let activatedAt = lic.activatedAt;

    if (lic.freezeExpiryUntilFirstActivation && !activatedAt) {
      activatedAt = now;
      const unit = (lic.expiryUnit === "weeks" || lic.expiryUnit === "months" ? lic.expiryUnit : "days") as ExpiryUnit;
      expiresAt = addExpiryFrom(now, lic.expiryAmount, unit);
      await tx.panelLicense.update({
        where: { id: lic.id },
        data: { activatedAt, expiresAt },
      });
    }

    const licAfter = { ...lic, expiresAt, activatedAt, devices: lic.devices };

    if (expiresAt && expiresAt.getTime() < now.getTime()) {
      return { valid: false, code: VERIFY_CODES.EXPIRED, message: "License has expired" } as const;
    }

    const hasDevice = lic.devices.some((d) => d.hwid === hwidRaw);
    const limit = lic.unlimitedDevices ? Number.POSITIVE_INFINITY : lic.deviceLimit;

    if (!hasDevice && lic.devices.length >= limit) {
      return {
        valid: false,
        code: VERIFY_CODES.DEVICE_LIMIT,
        message: "Device limit reached for this license",
      } as const;
    }

    if (!hasDevice) {
      await tx.licenseDevice.create({
        data: { licenseId: lic.id, hwid: hwidRaw },
      });
    }

    const devices = await tx.licenseDevice.findMany({ where: { licenseId: lic.id } });

    return {
      valid: true,
      licenseId: lic.id,
      subscription: lic.subscription,
      expiresAt: expiresAt?.toISOString() ?? null,
      freezePending: false,
      deviceLimit: lic.unlimitedDevices ? -1 : lic.deviceLimit,
      devicesUsed: devices.length,
      unlimitedDevices: lic.unlimitedDevices,
      panelAccessDisabled: lic.disableUserPanelAccess,
      message: "OK",
    };
  });
}

export function panelLicenseToEntry(lic: PanelLicense): LicenseEntry {
  const ks = lic.keySource;
  const keySource =
    ks === "explicit" || ks === "local" || ks === "sdk" ? ks : undefined;
  const unit =
    lic.expiryUnit === "weeks" || lic.expiryUnit === "months" ? lic.expiryUnit : "days";
  return {
    id: lic.id,
    key: lic.key,
    keySource,
    email: lic.email,
    subscription: lic.subscription,
    deviceLimit: lic.deviceLimit,
    unlimitedDevices: lic.unlimitedDevices,
    expiryAmount: lic.expiryAmount,
    expiryUnit: unit,
    freezeExpiryUntilFirstActivation: lic.freezeExpiryUntilFirstActivation,
    disableUserPanelAccess: lic.disableUserPanelAccess,
    note: lic.note,
    createdAt: lic.createdAt.toISOString(),
    expiresAt: lic.expiresAt?.toISOString() ?? null,
    isDefault: lic.isDefault,
    lastVerify:
      lic.lastVerifyAt && lic.lastVerifyOk !== null && lic.lastVerifyMessage
        ? {
            ok: lic.lastVerifyOk,
            message: lic.lastVerifyMessage,
            at: lic.lastVerifyAt.toISOString(),
          }
        : null,
  };
}

export async function recordLicenseVerifyTest(
  licenseId: string,
  ok: boolean,
  message: string,
): Promise<void> {
  await prisma.panelLicense.update({
    where: { id: licenseId },
    data: {
      lastVerifyAt: new Date(),
      lastVerifyOk: ok,
      lastVerifyMessage: message.slice(0, 500),
    },
  });
}
