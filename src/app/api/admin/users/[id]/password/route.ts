import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";

const BodySchema = z.object({
  newPassword: z.string().min(8).max(200),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: RouteContext) {
  const actor = await requirePermission("users.update");
  if (!actor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    const json = await req.json().catch(() => null);
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const exists = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (exists.role === "OWNER" && actor.role !== "OWNER") {
      return NextResponse.json(
        { error: "Only OWNER can reset password for OWNER accounts" },
        { status: 403 },
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await prisma.user.update({
      where: { id },
      data: { passwordHash },
    });

    void logAuditAction({
      action: "USER_PASSWORD_RESET",
      entityType: "USER",
      entityId: id,
      actor,
      targetUserId: id,
      request: req,
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    console.error("[POST /api/admin/users/[id]/password]", e);
    return NextResponse.json({ error: "Could not update password" }, { status: 500 });
  }
}
