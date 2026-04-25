/**
 * Default license key for optional AuthlyX user registration (reads from panel DB).
 */
export async function fetchDefaultPanelLicenseKey(): Promise<string> {
  try {
    const r = await fetch("/api/licenses/default-key", { credentials: "include" });
    if (!r.ok) return "";
    const d = (await r.json()) as { key?: string | null };
    return typeof d.key === "string" ? d.key.trim() : "";
  } catch {
    return "";
  }
}
