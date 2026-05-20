/** Uploadable Prime Storm packages shown together in Download Center. */
export const PRIME_STORM_PACKAGE_KEYS = ["prime-storm-panel", "prime-storm-bypass-uid"] as const;

export type PrimeStormPackageKey = (typeof PRIME_STORM_PACKAGE_KEYS)[number];

export function isPrimeStormPackageKey(key: string): key is PrimeStormPackageKey {
  return (PRIME_STORM_PACKAGE_KEYS as readonly string[]).includes(key);
}

/** Built-in Download Center keys that support an editable version field. */
export const DOWNLOAD_VERSION_KEYS = new Set([
  "prime-storm-panel",
  "prime-storm-bypass-uid",
  "bluestacks-522",
]);

export function downloadItemAllowsVersion(key: string): boolean {
  return DOWNLOAD_VERSION_KEYS.has(key);
}

export function downloadItemIconSrc(key: string): string | null {
  if (key === "drivers-requirements") return "/download-icons/csharp.png";
  if (key === "free-fire-normal-ob53") return "/download-icons/freefire.png";
  if (key === "free-fire-india") return "/download-icons/freefire.png";
  if (key === "free-fire-beta-tela") return "/download-icons/freefire.png";
  if (key === "bluestacks-522") return "/download-icons/bluestacks.png";
  if (key === "prime-storm-panel" || key === "prime-storm-bypass-uid") {
    return "/download-icons/prime-storm.png";
  }
  return null;
}
