import { NextResponse } from "next/server";
import { z } from "zod";
import type { AppPermission } from "@/lib/permissions";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import {
  assertAdminKeepsSettingsView,
  defaultBooleanMatrix,
  getEffectiveBooleanMatrix,
  persistPermissionMatrixFromUi,
} from "@/lib/permissionMatrix";
import { logAuditAction } from "@/lib/audit";
import { requireRole } from "@/lib/rbac";

function isAppPermission(v: string): v is AppPermission {
  return (ALL_PERMISSIONS as readonly string[]).includes(v);
}

const permissionKeySchema = z.string().refine(isAppPermission, "Invalid permission key");

const fullRolePermissionMapSchema = z
  .record(permissionKeySchema, z.boolean())
  .superRefine((row, ctx) => {
    for (const p of ALL_PERMISSIONS) {
      if (typeof row[p] !== "boolean") {
        ctx.addIssue({ code: "custom", message: `Missing boolean for permission "${p}"` });
      }
    }
  });

const patchBodySchema = z.object({
  matrix: z
    .object({
      ADMIN: fullRolePermissionMapSchema,
      SUPPORT: fullRolePermissionMapSchema,
      MODERATOR: fullRolePermissionMapSchema,
      CLIENT: fullRolePermissionMapSchema,
    })
    .strict(),
});

export async function GET() {
  const owner = await requireRole("OWNER");
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [effective, defaults] = await Promise.all([getEffectiveBooleanMatrix(), Promise.resolve(defaultBooleanMatrix())]);

  return NextResponse.json({ matrix: effective, defaults });
}

export async function PATCH(req: Request) {
  const owner = await requireRole("OWNER");
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const adminCheck = assertAdminKeepsSettingsView(parsed.data.matrix);
  if (!adminCheck.ok) {
    return NextResponse.json({ error: adminCheck.error }, { status: 400 });
  }

  await persistPermissionMatrixFromUi(parsed.data.matrix);

  void logAuditAction({
    action: "PERMISSIONS_UPDATE",
    entityType: "PERMISSION",
    entityId: "role-matrix",
    actor: { id: owner.id, email: owner.email, role: owner.role },
    request: req,
    metadata: { roles: ["ADMIN", "SUPPORT", "MODERATOR", "CLIENT"] },
  });

  const matrix = await getEffectiveBooleanMatrix();
  return NextResponse.json({ ok: true, matrix });
}
