import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { notifyTicketCreated } from "@/lib/notifications";

const TicketCreateSchema = z.object({
  productId: z.string().min(1),
  remark: z.string().trim().min(3).max(4000),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const canViewAllTickets = hasPermission(user, "tickets.view");

  const items = await prisma.ticket.findMany({
    where: canViewAllTickets ? undefined : { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      remark: true,
      productId: true,
      productName: true,
      productPriceCents: true,
      currency: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          role: true,
        },
      },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = TicketCreateSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: {
      id: true,
      title: true,
      priceCents: true,
      currency: true,
    },
  });
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const created = await prisma.ticket.create({
    data: {
      userId: user.id,
      productId: product.id,
      productName: product.title,
      productPriceCents: product.priceCents,
      currency: product.currency,
      remark: parsed.data.remark,
      status: "OPEN",
    },
    select: {
      id: true,
      status: true,
      remark: true,
      productId: true,
      productName: true,
      productPriceCents: true,
      currency: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Notify staff (ADMIN/SUPPORT/OWNER) about the new ticket, but never notify the creator.
  try {
    const actorLabel = user.username ?? user.name ?? user.email;
    void notifyTicketCreated({
      ticketId: created.id,
      actorUserId: user.id,
      actorLabel,
      productName: created.productName,
    });
  } catch {
    // Best-effort: don't break ticket creation if notifications fail.
  }

  void logAuditAction({
    action: "TICKET_CREATE",
    entityType: "TICKET",
    entityId: created.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: { productId: created.productId, productName: created.productName },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

