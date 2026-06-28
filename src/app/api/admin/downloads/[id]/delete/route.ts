import { NextResponse } from "next/server";
import { z } from "zod";
import { del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";

export const runtime = "nodejs";
export const maxDuration = 60;

const ParamsSchema = z.object({ id: z.string().min(1) });

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("downloads.upload");
    if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const params = ParamsSchema.safeParse(await ctx.params);
    if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const item = await prisma.downloadItem.findUnique({
      where: { id: params.data.id },
      select: { id: true, key: true, type: true, url: true, fileName: true, fileSize: true },
    });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (item.type !== "INTERNAL_FILE") {
      return NextResponse.json({ error: "Only internal file items can be modified" }, { status: 400 });
    }

    if (item.url) {
      await del(item.url).catch(() => {});
    }

    const updated = await prisma.downloadItem.update({
      where: { id: item.id },
      data: {
        url: null,
        fileName: null,
        fileSize: null,
        fileType: null,
        lastUpdated: new Date(),
      },
      select: {
        id: true,
        url: true,
        fileName: true,
        fileSize: true,
        fileType: true,
        lastUpdated: true,
        updatedAt: true,
      },
    });

    void logAuditAction({
      action: "DOWNLOAD_FILE_DELETE",
      entityType: "DOWNLOAD",
      entityId: item.id,
      actor: { id: user.id, email: user.email, role: user.role },
      request: req,
      metadata: { key: item.key, fileName: item.fileName, fileSize: item.fileSize },
    });

    return NextResponse.json(
      {
        item: {
          ...updated,
          lastUpdated: updated.lastUpdated ? updated.lastUpdated.toISOString() : null,
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: "Delete failed", details: message }, { status: 500 });
  }
}
