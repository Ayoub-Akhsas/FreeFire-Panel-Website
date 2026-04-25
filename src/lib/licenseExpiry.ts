/** Shared expiry computation for licenses / panel users (browser or server). */

export type ExpiryUnit = "days" | "weeks" | "months";

export function addExpiryFrom(
  from: Date,
  amount: number,
  unit: ExpiryUnit,
): Date {
  const d = new Date(from.getTime());
  const n = Math.max(0, Math.floor(amount)) || 0;
  if (unit === "days") d.setDate(d.getDate() + n);
  else if (unit === "weeks") d.setDate(d.getDate() + n * 7);
  else d.setMonth(d.getMonth() + n);
  return d;
}

export function computeExpiryIso(
  amount: number,
  unit: ExpiryUnit,
  freeze: boolean,
): string | null {
  if (freeze) return null;
  return addExpiryFrom(new Date(), amount, unit).toISOString();
}
