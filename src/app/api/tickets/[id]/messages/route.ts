import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { notifyTicketReply } from "@/lib/notifications";

const ParamsSchema = z.object({ id: z.string().min(1) });

const AttachmentSchema = z.object({
  url: z.string().url(),
  fileName: z.string().min(1).max(500),
  fileType: z.string().min(1).max(200),
  fileSize: z.number().int().min(1).max(10 * 1024 * 1024),
});

const MessageCreateSchema = z
  .object({
    message: z.string().trim().min(1).max(8000),
    attachments: z.array(AttachmentSchema).max(5).optional(),
  })
  .strict();

function isPrivileged(user: { role: string; permissions?: readonly string[] }) {
  return hasPermission(user as never, "tickets.view") || hasPermission(user as never, "tickets.reply");
}

async function getTicketForAccess(ticketId: string) {
  return prisma.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      status: true,
      userId: true,
      createdAt: true,
      updatedAt: true,
      remark: true,
      productId: true,
      productName: true,
      productPriceCents: true,
      currency: true,
    },
  });
}

const messageSelect = {
  id: true,
  message: true,
  createdAt: true,
  updatedAt: true,
  sender: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      role: true,
    },
  },
  attachments: {
    select: {
      id: true,
      url: true,
      fileName: true,
      fileType: true,
      fileSize: true,
    },
    orderBy: { createdAt: "asc" as const },
  },
};

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ticket = await getTicketForAccess(params.data.id);
  if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const privileged = isPrivileged(user);
  const isOwner = ticket.userId === user.id;
  if (!isOwner && !privileged) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!isOwner && !hasPermission(user, "tickets.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await prisma.ticketMessage.findMany({
    where: { ticketId: ticket.id },
    orderBy: { createdAt: "asc" },
    select: messageSelect,
  });

  return NextResponse.json({ ticket, items });
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = MessageCreateSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const ticket = await getTicketForAccess(params.data.id);
  if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const privileged = hasPermission(user, "tickets.reply");
  const isOwner = ticket.userId === user.id;
  if (!isOwner && !privileged) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!isOwner && !hasPermission(user, "tickets.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (ticket.status === "CLOSED" && !privileged) {
    return NextResponse.json({ error: "This ticket is closed" }, { status: 400 });
  }

  const nextStatus = privileged ? "ANSWERED" : "OPEN";
  const attachments = parsed.data.attachments ?? [];

  const created = await prisma.$transaction(async (tx) => {
    const msg = await tx.ticketMessage.create({
      data: {
        ticketId: ticket.id,
        senderId: user.id,
        message: parsed.data.message,
        ...(attachments.length > 0
          ? {
              attachments: {
                create: attachments.map((a) => ({
                  url: a.url,
                  fileName: a.fileName,
                  fileType: a.fileType,
                  fileSize: a.fileSize,
                })),
              },
            }
          : {}),
      },
      select: messageSelect,
    });

    await tx.ticket.update({
      where: { id: ticket.id },
      data: {
        status: nextStatus,
        updatedAt: new Date(),
      },
      select: { id: true },
    });

    return msg;
  });

  // Notify relevant parties about the reply (best-effort).
  try {
    const actorIsPrivileged = hasPermission(user, "tickets.reply");
    const actorLabel = user.username ?? user.name ?? user.email;
    void notifyTicketReply({
      ticketId: ticket.id,
      ticketOwnerId: ticket.userId,
      actorUserId: user.id,
      actorIsPrivileged,
      actorLabel,
    });
  } catch {
    // Don't break chat UX if notification creation fails.
  }

  void logAuditAction({
    action: "TICKET_REPLY",
    entityType: "TICKET",
    entityId: ticket.id,
    actor: { id: user.id, email: user.email, role: user.role },
    targetUserId: ticket.userId,
    request: req,
    metadata: {
      messageId: created.id,
      staffReply: hasPermission(user, "tickets.reply"),
      attachmentCount: attachments.length,
    },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
