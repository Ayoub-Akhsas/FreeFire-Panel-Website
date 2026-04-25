/**
 * AuthlyX REST client (server-only).
 * Configure via env: AUTHLYX_OWNER_ID, AUTHLYX_APP_NAME, AUTHLYX_SECRET, AUTHLYX_APP_VERSION (optional).
 * Optional: AUTHLYX_API_BASE (default https://authly.cc/api/v1), AUTHLYX_APPLICATION_HASH if your app uses hash checks.
 *
 * @see https://authly.cc/docs-api-init
 * @see https://authly.cc/docs-api-register
 */

function baseUrl() {
  return (process.env.AUTHLYX_API_BASE ?? "https://authly.cc/api/v1").replace(/\/$/, "");
}

type ApiError = { success: false; code?: string; message: string };

function parseJson(data: unknown): ApiError | null {
  if (typeof data !== "object" || data === null) return { success: false, message: "Invalid response" };
  const rec = data as Record<string, unknown>;
  if (rec.success === true) return null;
  const message = typeof rec.message === "string" ? rec.message : "Request failed";
  const code = typeof rec.code === "string" ? rec.code : undefined;
  return { success: false, code, message };
}

export async function authlyxInit(): Promise<
  { ok: true; sessionId: string } | { ok: false; message: string; code?: string }
> {
  const owner_id = process.env.AUTHLYX_OWNER_ID;
  const app_name = process.env.AUTHLYX_APP_NAME;
  const version = process.env.AUTHLYX_APP_VERSION ?? "1.0.0";
  const secret = process.env.AUTHLYX_SECRET;
  if (!owner_id || !app_name || !secret) {
    return {
      ok: false,
      message: "AuthlyX is not configured. Set AUTHLYX_OWNER_ID, AUTHLYX_APP_NAME, and AUTHLYX_SECRET.",
    };
  }

  const body: Record<string, string> = { owner_id, app_name, version, secret };
  const hash = process.env.AUTHLYX_APPLICATION_HASH;
  if (hash) body.hash = hash;

  const res = await fetch(`${baseUrl()}/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data: unknown = await res.json().catch(() => null);
  const err = parseJson(data);
  if (err) return { ok: false, message: err.message, code: err.code };

  if (typeof data === "object" && data !== null && "session_id" in data) {
    const sid = (data as { session_id?: unknown }).session_id;
    if (typeof sid === "string" && sid.length > 0) {
      return { ok: true, sessionId: sid };
    }
  }
  return { ok: false, message: "Init response missing session_id" };
}

export async function authlyxRegister(
  sessionId: string,
  input: {
    username: string;
    password: string;
    licenseKey: string;
    email: string | null;
  },
): Promise<{ ok: true } | { ok: false; message: string; code?: string }> {
  const body: Record<string, string> = {
    session_id: sessionId,
    username: input.username.trim(),
    password: input.password,
    key: input.licenseKey.trim(),
  };
  const email = input.email?.trim();
  if (email) body.email = email;

  const res = await fetch(`${baseUrl()}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data: unknown = await res.json().catch(() => null);
  const err = parseJson(data);
  if (err) return { ok: false, message: err.message, code: err.code };
  return { ok: true };
}

/**
 * License-key login (validate key against AuthlyX). Requires Init first.
 * Body: session_id, license_key, hwid (see AuthlyX license login endpoint).
 */
export async function authlyxLicenseLogin(
  sessionId: string,
  licenseKey: string,
): Promise<{ ok: true } | { ok: false; message: string; code?: string }> {
  const hwid = process.env.AUTHLYX_LICENSE_HWID ?? "ffp-web-license-verify";
  const res = await fetch(`${baseUrl()}/licenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_id: sessionId,
      license_key: licenseKey.trim(),
      hwid,
    }),
  });

  const data: unknown = await res.json().catch(() => null);
  const err = parseJson(data);
  if (err) return { ok: false, message: err.message, code: err.code };
  return { ok: true };
}
