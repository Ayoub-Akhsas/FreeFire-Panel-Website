import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { cacheDel } from "@/services/cache";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";
import { HOME_TRENDING_CACHE_KEY } from "@/lib/listTrendingProducts";

const ParamsSchema = z.object({ id: z.string().min(1) });

const StockStatusSchema = z.enum(["IN_STOCK", "OUT_OF_STOCK"]);

const ProductUpdateSchema = z
  .object({
    title: z.string().min(2).max(120).optional(),
    description: z.string().max(2000).optional().nullable(),
    priceCents: z.number().int().min(0).optional(),
    currency: z.string().min(3).max(6).optional(),
    rating: z.number().min(0).max(5).optional(),
    active: z.boolean().optional(),
    stockQty: z.number().int().min(0).optional(),
    stockStatus: StockStatusSchema.optional(),
    imageUrl: z
      .string()
      .max(500)
      .optional()
      .nullable()
      .refine(
        (v) => v == null || v.startsWith("/") || /^https?:\/\//i.test(v),
        "Invalid image URL",
      ),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "No fields to update" });

const LIST_CACHE_KEY_ACTIVE = "products:list:v1:active";
const LIST_CACHE_KEY_ALL = "products:list:v1:all";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const item = await prisma.product.findUnique({ where: { id: params.data.id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!item.active) {
    const user = await getSessionUser();
    if (!hasPermission(user, "products.view")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  }
  return NextResponse.json({ item });
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requirePermission("products.update");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = ProductUpdateSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const patch = { ...parsed.data } as Record<string, unknown>;
  if (typeof parsed.data.stockQty === "number") {
    patch.stockStatus = parsed.data.stockQty > 0 ? "IN_STOCK" : "OUT_OF_STOCK";
  }

  const updated = await prisma.product.update({
    where: { id: params.data.id },
    data: patch,
  });
  await cacheDel(LIST_CACHE_KEY_ACTIVE);
  await cacheDel(LIST_CACHE_KEY_ALL);
  await cacheDel(HOME_TRENDING_CACHE_KEY);

  void logAuditAction({
    action: "PRODUCT_UPDATE",
    entityType: "PRODUCT",
    entityId: params.data.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: { fields: Object.keys(parsed.data) },
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await requirePermission("products.delete");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existing = await prisma.product.findUnique({
    where: { id: params.data.id },
    select: { title: true },
  });

  await prisma.product.delete({ where: { id: params.data.id } });
  await cacheDel(LIST_CACHE_KEY_ACTIVE);
  await cacheDel(LIST_CACHE_KEY_ALL);
  await cacheDel(HOME_TRENDING_CACHE_KEY);

  void logAuditAction({
    action: "PRODUCT_DELETE",
    entityType: "PRODUCT",
    entityId: params.data.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: existing ? { title: existing.title } : undefined,
  });

  return NextResponse.json({ ok: true });
}

