import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ParamsSchema = z.object({ id: z.string().min(1) });

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.downloadItem.update({
    where: { id: params.data.id },
    data: { downloadCount: { increment: 1 } },
    select: { id: true },
  });

  return NextResponse.json({ ok: true });
}

