import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { downloadItemAllowsVersion } from "@/lib/downloadItemKeys";
import { requirePermission } from "@/lib/rbac";

const ParamsSchema = z.object({ id: z.string().min(1) });

const PatchSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
    version: z.string().trim().min(1).max(80).nullable().optional(),
    icon: z.string().trim().min(1).max(200).nullable().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().min(0).max(999).optional(),
    url: z
      .string()
      .url()
      .refine((v) => v.startsWith("http://") || v.startsWith("https://"), "URL must start with http:// or https://")
      .nullable()
      .optional(),
  })
  .strict();

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("downloads.update");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = PatchSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const existing = await prisma.downloadItem.findUnique({
    where: { id: params.data.id },
    select: { id: true, type: true, key: true, title: true, description: true, url: true, version: true, icon: true },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // External URL can only be set for EXTERNAL_LINK items.
  if (typeof parsed.data.url !== "undefined" && existing.type !== "EXTERNAL_LINK") {
    return NextResponse.json({ error: "URL can only be set for external link items" }, { status: 400 });
  }

  // Version is only supported for specific items.
  if (typeof parsed.data.version !== "undefined") {
    if (!downloadItemAllowsVersion(existing.key)) {
      return NextResponse.json(
        { error: "Version is only editable for Prime Storm Panel, Prime Storm Bypass UID, and BlueStacks 5.22" },
        { status: 400 },
      );
    }
  }

  const touchesLastUpdated =
    (typeof parsed.data.title !== "undefined" && parsed.data.title !== existing.title) ||
    (typeof parsed.data.description !== "undefined" && parsed.data.description !== existing.description) ||
    (typeof parsed.data.url !== "undefined" && parsed.data.url !== existing.url) ||
    (typeof parsed.data.version !== "undefined" && parsed.data.version !== existing.version) ||
    (typeof parsed.data.icon !== "undefined" && parsed.data.icon !== existing.icon);

  const updated = await prisma.downloadItem.update({
    where: { id: existing.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      version: typeof parsed.data.version === "undefined" ? undefined : parsed.data.version,
      icon: typeof parsed.data.icon === "undefined" ? undefined : parsed.data.icon,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      url: typeof parsed.data.url === "undefined" ? undefined : parsed.data.url,
      ...(touchesLastUpdated ? { lastUpdated: new Date() } : {}),
    },
    select: {
      id: true,
      key: true,
      title: true,
      description: true,
      type: true,
      url: true,
      fileName: true,
      fileSize: true,
      fileType: true,
      icon: true,
      version: true,
      lastUpdated: true,
      isActive: true,
      sortOrder: true,
      downloadCount: true,
      updatedAt: true,
    },
  });

  const changedKeys = Object.keys(parsed.data).filter((k) => typeof (parsed.data as Record<string, unknown>)[k] !== "undefined");

  void logAuditAction({
    action: "DOWNLOAD_UPDATE",
    entityType: "DOWNLOAD",
    entityId: updated.id,
    actor: { id: user.id, email: user.email, role: user.role },
    request: req,
    metadata: { key: updated.key, changed: changedKeys },
  });

  return NextResponse.json({
    item: {
      ...updated,
      lastUpdated: updated.lastUpdated ? updated.lastUpdated.toISOString() : null,
      updatedAt: updated.updatedAt.toISOString(),
    },
  });
}

