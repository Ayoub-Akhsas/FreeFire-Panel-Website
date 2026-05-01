import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type CreateNotificationInput = {
  userId: string | null;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  /** If provided, don't notify this user (usually the actor). */
  actorUserId?: string | null;
};

export async function createNotification(input: CreateNotificationInput) {
  const actorUserId = input.actorUserId ?? null;
  if (!input.userId) return null;
  if (actorUserId && input.userId === actorUserId) return null;

  return prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link ?? null,
    },
    select: {
      id: true,
      userId: true,
      type: true,
      title: true,
      message: true,
      link: true,
      readAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function notifyUser(args: {
  userId: string;
  actorUserId?: string | null;
  type: string;
  title: string;
  message: string;
  link?: string | null;
}) {
  return createNotification({
    userId: args.userId,
    actorUserId: args.actorUserId ?? null,
    type: args.type,
    title: args.title,
    message: args.message,
    link: args.link ?? null,
  });
}

export async function notifyAdmins(args: {
  actorUserId?: string | null;
  type: string;
  title: string;
  message: string;
  link?: string | null;
}) {
  const actorUserId = args.actorUserId ?? null;

  const recipients = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "SUPPORT", "OWNER"] } },
    select: { id: true },
  });

  const data: Prisma.NotificationCreateManyInput[] = recipients
    .map((u) => u.id)
    .filter((id) => (actorUserId ? id !== actorUserId : true))
    .map((id) => ({
      userId: id,
      type: args.type,
      title: args.title,
      message: args.message,
      link: args.link ?? null,
    }));

  if (data.length === 0) return { created: 0 };

  const result = await prisma.notification.createMany({ data });
  return { created: result.count };
}

export async function notifyTicketCreated(args: {
  ticketId: string;
  actorUserId: string;
  actorLabel: string;
  productName?: string | null;
}) {
  const title = "New ticket created";
  const message = `${args.actorLabel} created a new support ticket${args.productName ? ` for ${args.productName}` : ""}.`;
  return notifyAdmins({
    actorUserId: args.actorUserId,
    type: "ticket.created",
    title,
    message,
    link: `/settings/tickets/${args.ticketId}`,
  });
}

export async function notifyTicketReply(args: {
  ticketId: string;
  ticketOwnerId: string;
  actorUserId: string;
  actorIsPrivileged: boolean;
  actorLabel: string;
}) {
  if (args.actorIsPrivileged) {
    return notifyUser({
      userId: args.ticketOwnerId,
      actorUserId: args.actorUserId,
      type: "ticket.reply",
      title: "Support replied",
      message: `${args.actorLabel} replied to your ticket.`,
      link: `/profile/tickets/${args.ticketId}`,
    });
  }

  return notifyAdmins({
    actorUserId: args.actorUserId,
    type: "ticket.reply",
    title: "New ticket reply",
    message: `${args.actorLabel} replied to a ticket.`,
    link: `/settings/tickets/${args.ticketId}`,
  });
}

export async function notifyTicketStatusChange(args: {
  ticketId: string;
  ticketOwnerId: string;
  actorUserId: string;
  actorLabel: string;
  fromStatus: string;
  toStatus: string;
}) {
  if (args.fromStatus === args.toStatus) return null;

  const type =
    args.toStatus === "CLOSED"
      ? "ticket.closed"
      : args.fromStatus === "CLOSED" && args.toStatus === "OPEN"
        ? "ticket.status"
        : "ticket.status";

  const title =
    args.toStatus === "CLOSED"
      ? "Ticket closed"
      : args.fromStatus === "CLOSED" && args.toStatus === "OPEN"
        ? "Ticket reopened"
        : "Ticket status updated";

  const message =
    args.toStatus === "CLOSED"
      ? `${args.actorLabel} closed your ticket.`
      : args.fromStatus === "CLOSED" && args.toStatus === "OPEN"
        ? `${args.actorLabel} reopened your ticket.`
        : `${args.actorLabel} changed your ticket status to ${args.toStatus}.`;

  return notifyUser({
    userId: args.ticketOwnerId,
    actorUserId: args.actorUserId,
    type,
    title,
    message,
    link: `/profile/tickets/${args.ticketId}`,
  });
}

