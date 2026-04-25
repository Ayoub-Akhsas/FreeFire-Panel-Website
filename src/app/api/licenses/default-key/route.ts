import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

/** Returns the key marked default (for optional AuthlyX registration flows). */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const def = await prisma.panelLicense.findFirst({
    where: { isDefault: true },
    select: { key: true },
  });
  if (def) {
    return NextResponse.json({ key: def.key });
  }

  const first = await prisma.panelLicense.findFirst({
    orderBy: { createdAt: "asc" },
    select: { key: true },
  });

  return NextResponse.json({ key: first?.key ?? null });
}
