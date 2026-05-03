import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";

const PatchSchema = z.object({
  email: z.string().email().optional(),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores")
    .optional(),
  name: z.union([z.string().max(120), z.literal("")]).optional(),
  role: z.enum(["OWNER", "ADMIN", "SUPPORT", "MODERATOR", "CLIENT"]).optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: RouteContext) {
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
    const parsed = PatchSchema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const update: Prisma.UserUpdateInput = {};

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { role: true, email: true, username: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (existing.role === "OWNER" && actor.role !== "OWNER") {
      return NextResponse.json(
        { error: "Only OWNER can change an OWNER account" },
        { status: 403 },
      );
    }

    if (data.role !== undefined) {
      if (data.role === "OWNER" && actor.role !== "OWNER") {
        return NextResponse.json({ error: "Only OWNER can assign OWNER role" }, { status: 403 });
      }
      if (existing.role === "OWNER" && actor.role !== "OWNER") {
        return NextResponse.json({ error: "Only OWNER can change OWNER role" }, { status: 403 });
      }
      if (existing.role === "OWNER" && data.role !== "OWNER") {
        const ownerCount = await prisma.user.count({ where: { role: "OWNER" } });
        if (ownerCount <= 1) {
          return NextResponse.json(
            { error: "Cannot demote the last owner account" },
            { status: 400 },
          );
        }
      }
      update.role = data.role;
    }

    if (data.email !== undefined) update.email = data.email;
    if (data.username !== undefined) update.username = data.username.toLowerCase();
    if (data.name !== undefined) update.name = data.name.trim() === "" ? null : data.name.trim();

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: update,
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    const meta: Record<string, unknown> = { fields: Object.keys(update) };
    if (data.role !== undefined) {
      meta.roleFrom = existing.role;
      meta.roleTo = data.role;
    }
    if (data.email !== undefined) meta.emailFrom = existing.email;
    if (data.username !== undefined) meta.usernameFrom = existing.username;

    void logAuditAction({
      action: "USER_UPDATE",
      entityType: "USER",
      entityId: id,
      actor,
      targetUserId: id,
      request: req,
      metadata: meta as Prisma.InputJsonValue,
    });

    return NextResponse.json({ user });
  } catch (e: unknown) {
    console.error("[PATCH /api/admin/users/[id]]", e);
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2025") {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      if (e.code === "P2002") {
        return NextResponse.json(
          { error: "That email or username is already in use" },
          { status: 409 },
        );
      }
    }
    return NextResponse.json({ error: "Could not update user" }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: RouteContext) {
  const actor = await requirePermission("users.delete");
  if (!actor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (id === actor.id) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (target.role === "OWNER" && actor.role !== "OWNER") {
      return NextResponse.json(
        { error: "Only OWNER can delete an OWNER account" },
        { status: 403 },
      );
    }

    if (target.role === "OWNER") {
      const ownerCount = await prisma.user.count({ where: { role: "OWNER" } });
      if (ownerCount <= 1) {
        return NextResponse.json(
          { error: "Cannot delete the last owner account" },
          { status: 400 },
        );
      }
    }

    await prisma.user.delete({ where: { id } });

    void logAuditAction({
      action: "USER_DELETE",
      entityType: "USER",
      entityId: id,
      actor,
      targetUserId: id,
      request: req,
      metadata: { deletedRole: target.role },
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    console.error("[DELETE /api/admin/users/[id]]", e);
    return NextResponse.json({ error: "Could not delete user" }, { status: 500 });
  }
}
