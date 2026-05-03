import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { requirePermission } from "@/lib/rbac";
import { notifyTicketStatusChange } from "@/lib/notifications";

const ParamsSchema = z.object({ id: z.string().min(1) });
const TicketStatusSchema = z.enum(["OPEN", "PENDING", "ANSWERED", "CLOSED"]);
const TicketPatchSchema = z
  .object({
    status: TicketStatusSchema,
  })
  .strict();

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = TicketPatchSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const requiredPermission =
    parsed.data.status === "CLOSED" ? "tickets.close" : "tickets.reply";
  if (!hasPermission(user, requiredPermission)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [before, updated] = await prisma.$transaction([
    prisma.ticket.findUnique({
      where: { id: params.data.id },
      select: { id: true, status: true, userId: true },
    }),
    prisma.ticket.update({
      where: { id: params.data.id },
      data: { status: parsed.data.status },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    }),
  ]);

  if (before) {
    try {
      const actorLabel = user.username ?? user.name ?? user.email;
      void notifyTicketStatusChange({
        ticketId: before.id,
        ticketOwnerId: before.userId,
        actorUserId: user.id,
        actorLabel,
        fromStatus: before.status,
        toStatus: updated.status,
      });
    } catch {
      // Best-effort
    }

    void logAuditAction({
      action: "TICKET_STATUS_CHANGE",
      entityType: "TICKET",
      entityId: before.id,
      actor: { id: user.id, email: user.email, role: user.role },
      targetUserId: before.userId,
      request: req,
      metadata: { fromStatus: before.status, toStatus: updated.status },
    });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requirePermission("tickets.delete");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ticket = await prisma.ticket.findUnique({
    where: { id: params.data.id },
    select: { userId: true },
  });

  await prisma.ticket.delete({ where: { id: params.data.id } });

  void logAuditAction({
    action: "TICKET_DELETE",
    entityType: "TICKET",
    entityId: params.data.id,
    actor: { id: user.id, email: user.email, role: user.role },
    targetUserId: ticket?.userId ?? undefined,
    request: req,
  });

  return NextResponse.json({ ok: true });
}

