import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { listProducts } from "@/lib/listProducts";
import { cacheDel } from "@/services/cache";
import { requireAuth } from "@/services/requireAuth";

const ProductCreateSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
  priceCents: z.number().int().min(0),
  currency: z.string().min(3).max(6).default("USD"),
  rating: z.number().min(0).max(5).default(4.7),
  imageUrl: z.string().url().optional(),
});

const CACHE_KEY = "products:list:v1";

export async function GET() {
  const items = await listProducts();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = ProductCreateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const created = await prisma.product.create({ data: parsed.data });
  await cacheDel(CACHE_KEY);

  return NextResponse.json({ item: created }, { status: 201 });
}

