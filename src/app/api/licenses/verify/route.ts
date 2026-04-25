import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/requireAdmin";
import { verifyPanelLicense } from "@/lib/licenses/panelLicenseService";

const BodySchema = z.object({
  licenseKey: z.string().min(1),
  hwid: z.string().optional(),
  dryRun: z.boolean().optional(),
});

/**
 * Validates a license for the Windows app (or admin dry-run from the panel).
 * Optional: set LICENSE_VERIFY_SECRET and send header `x-license-verify-secret` for non–dry-run calls.
 */
export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { valid: false, code: "BAD_REQUEST", message: "Invalid request body" },
      { status: 400 },
    );
  }

  const { licenseKey, hwid, dryRun } = parsed.data;

  if (dryRun) {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else {
    const secret = process.env.LICENSE_VERIFY_SECRET?.trim();
    if (secret) {
      const hdr = req.headers.get("x-license-verify-secret");
      if (hdr !== secret) {
        return NextResponse.json(
          { valid: false, code: "UNAUTHORIZED", message: "Invalid or missing verify secret" },
          { status: 401 },
        );
      }
    }
  }

  const result = await verifyPanelLicense({
    licenseKey,
    hwid: dryRun ? undefined : hwid,
    dryRun: Boolean(dryRun),
  });

  if (!result.valid) {
    return NextResponse.json(result, { status: 200 });
  }

  return NextResponse.json(result);
}
