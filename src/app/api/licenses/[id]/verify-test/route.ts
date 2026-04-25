import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import {
  recordLicenseVerifyTest,
  verifyPanelLicense,
  panelLicenseToEntry,
} from "@/lib/licenses/panelLicenseService";

type RouteCtx = { params: Promise<{ id: string }> };

/** Admin-only dry-run verify (no HWID / device registration). Updates last test columns. */
export async function POST(_req: Request, ctx: RouteCtx) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;
  const lic = await prisma.panelLicense.findUnique({ where: { id } });
  if (!lic) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = await verifyPanelLicense({ licenseKey: lic.key, dryRun: true });
  const ok = result.valid === true;
  const message = result.message;
  await recordLicenseVerifyTest(lic.id, ok, message);

  const updated = await prisma.panelLicense.findUniqueOrThrow({ where: { id: lic.id } });
  return NextResponse.json({
    ok,
    message,
    result,
    license: panelLicenseToEntry(updated),
  });
}
