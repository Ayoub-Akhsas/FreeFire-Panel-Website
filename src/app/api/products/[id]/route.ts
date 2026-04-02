import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { cacheDel } from "@/services/cache";
import { requireAuth } from "@/services/requireAuth";

const ParamsSchema = z.object({ id: z.string().min(1) });

const ProductUpdateSchema = z
  .object({
    title: z.string().min(2).max(120).optional(),
    description: z.string().max(2000).optional().nullable(),
    priceCents: z.number().int().min(0).optional(),
    currency: z.string().min(3).max(6).optional(),
    rating: z.number().min(0).max(5).optional(),
    imageUrl: z.string().url().optional().nullable(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "No fields to update" });

const LIST_CACHE_KEY = "products:list:v1";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const item = await prisma.product.findUnique({ where: { id: params.data.id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = ProductUpdateSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const updated = await prisma.product.update({
    where: { id: params.data.id },
    data: parsed.data,
  });
  await cacheDel(LIST_CACHE_KEY);

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.product.delete({ where: { id: params.data.id } });
  await cacheDel(LIST_CACHE_KEY);

  return NextResponse.json({ ok: true });
}

