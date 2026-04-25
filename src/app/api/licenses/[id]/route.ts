import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { panelLicenseToEntry } from "@/lib/licenses/panelLicenseService";

const PatchSchema = z.object({
  isDefault: z.boolean().optional(),
});

type RouteCtx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: RouteCtx) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = PatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    if (parsed.data.isDefault === true) {
      await prisma.$transaction(async (tx) => {
        await tx.panelLicense.updateMany({ data: { isDefault: false } });
        await tx.panelLicense.update({
          where: { id },
          data: { isDefault: true },
        });
      });
    } else if (parsed.data.isDefault === false) {
      await prisma.panelLicense.update({
        where: { id },
        data: { isDefault: false },
      });
    }
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const lic = await prisma.panelLicense.findUnique({ where: { id } });
  if (!lic) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ license: panelLicenseToEntry(lic) });
}

export async function DELETE(_req: Request, ctx: RouteCtx) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;
  try {
    await prisma.panelLicense.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
