import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { getSessionUser } from "@/lib/sessionUser";

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const updated = await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });

  void logAuditAction({
    action: "NOTIFICATION_READ_ALL",
    entityType: "NOTIFICATION",
    entityId: user.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: { count: updated.count },
  });

  return NextResponse.json({ ok: true, updated: updated.count });
}

