import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/sessionUser";

const ParamsSchema = z.object({ id: z.string().min(1) });

export async function PATCH(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existing = await prisma.notification.findUnique({
    where: { id: params.data.id },
    select: { id: true, userId: true, readAt: true },
  });
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.readAt) return NextResponse.json({ ok: true, id: existing.id, readAt: existing.readAt.toISOString() });

  const updated = await prisma.notification.update({
    where: { id: existing.id },
    data: { readAt: new Date() },
    select: { id: true, readAt: true },
  });

  return NextResponse.json({ ok: true, id: updated.id, readAt: updated.readAt?.toISOString() ?? null });
}

