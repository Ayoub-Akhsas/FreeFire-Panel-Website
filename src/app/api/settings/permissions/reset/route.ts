import { NextResponse } from "next/server";
import { defaultBooleanMatrix, getEffectiveBooleanMatrix, invalidatePermissionMatrixCache } from "@/lib/permissionMatrix";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requireRole } from "@/lib/rbac";

export async function POST(req: Request) {
  const owner = await requireRole("OWNER");
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.rolePermission.deleteMany({
    where: { role: { in: ["ADMIN", "SUPPORT", "MODERATOR", "CLIENT"] } },
  });
  invalidatePermissionMatrixCache();

  void logAuditAction({
    action: "PERMISSIONS_RESET",
    entityType: "PERMISSION",
    entityId: "role-matrix",
    actor: { id: owner.id, email: owner.email, role: owner.role },
    request: req,
  });

  const matrix = await getEffectiveBooleanMatrix();
  return NextResponse.json({ ok: true, matrix, defaults: defaultBooleanMatrix() });
}
