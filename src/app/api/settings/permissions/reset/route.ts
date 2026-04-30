import { NextResponse } from "next/server";
import { defaultBooleanMatrix, getEffectiveBooleanMatrix, invalidatePermissionMatrixCache } from "@/lib/permissionMatrix";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export async function POST() {
  const owner = await requireRole("OWNER");
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.rolePermission.deleteMany({
    where: { role: { in: ["ADMIN", "SUPPORT", "MODERATOR", "CLIENT"] } },
  });
  invalidatePermissionMatrixCache();

  const matrix = await getEffectiveBooleanMatrix();
  return NextResponse.json({ ok: true, matrix, defaults: defaultBooleanMatrix() });
}
