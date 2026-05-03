import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { listProducts } from "@/lib/listProducts";
import { cacheDel } from "@/services/cache";
import { getSessionUser } from "@/lib/sessionUser";
import { hasPermission } from "@/lib/rbacShared";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";
import { HOME_TRENDING_CACHE_KEY } from "@/lib/listTrendingProducts";

const StockStatusSchema = z.enum(["IN_STOCK", "OUT_OF_STOCK"]);

const ProductCreateSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(2000).optional().nullable(),
  priceCents: z.number().int().min(0),
  currency: z.string().min(3).max(6).default("USD"),
  rating: z.number().min(0).max(5).default(4.7),
  active: z.boolean().optional(),
  stockQty: z.number().int().min(0).optional(),
  stockStatus: StockStatusSchema.optional(),
  imageUrl: z
    .string()
    .max(500)
    .optional()
    .refine(
      (v) => v === undefined || v.startsWith("/") || /^https?:\/\//i.test(v),
      "Invalid image URL",
    ),
});

const CACHE_KEY_ACTIVE = "products:list:v1:active";
const CACHE_KEY_ALL = "products:list:v1:all";

export async function GET() {
  const user = await getSessionUser();
  const items = await listProducts({ includeInactive: hasPermission(user, "products.view") });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const user = await requirePermission("products.create");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const json = await req.json().catch(() => null);
  const parsed = ProductCreateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const stockQty = parsed.data.stockQty ?? 0;
  const stockStatus = stockQty > 0 ? "IN_STOCK" : "OUT_OF_STOCK";

  const created = await prisma.product.create({
    data: {
      ...parsed.data,
      stockQty,
      stockStatus,
    },
  });
  await cacheDel(CACHE_KEY_ACTIVE);
  await cacheDel(CACHE_KEY_ALL);
  await cacheDel(HOME_TRENDING_CACHE_KEY);

  void logAuditAction({
    action: "PRODUCT_CREATE",
    entityType: "PRODUCT",
    entityId: created.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: { title: created.title },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

