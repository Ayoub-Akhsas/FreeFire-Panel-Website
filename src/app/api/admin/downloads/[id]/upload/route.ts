import { NextResponse } from "next/server";
import { z } from "zod";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";
import {
  DOWNLOAD_UPLOAD_MAX_BYTES,
  DOWNLOAD_UPLOAD_MAX_LABEL,
  downloadUploadRouteConfig,
} from "@/lib/downloadUploadLimits";

export const runtime = "nodejs";

/** Route segment config — long uploads; body limit is set in next.config (proxyClientMaxBodySize). */
export const maxDuration = 300;

/** Documented limits for this route (also enforced below). */
export const uploadRouteConfig = downloadUploadRouteConfig;

const ParamsSchema = z.object({ id: z.string().min(1) });

const MAX_FILE_SIZE = DOWNLOAD_UPLOAD_MAX_BYTES;
const ALLOWED_EXT = new Set(["zip", "rar", "7z", "exe", "msi", "dll", "pdf", "txt"]);

function safeExt(originalName: string): string | null {
  const ext = originalName.split(".").pop()?.toLowerCase();
  if (!ext) return null;
  if (!/^[a-z0-9]+$/.test(ext)) return null;
  if (!ALLOWED_EXT.has(ext)) return null;
  return ext;
}

function safeDownloadFilename(originalName: string): string {
  // Remove path separators and control chars; keep it readable.
  const base = originalName
    .replace(/[\\\/]+/g, "_")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[<>:"|?*\x00-\x1F]/g, "")
    .trim();
  if (!base) return "download";
  // Avoid super long headers.
  return base.length > 140 ? base.slice(0, 140) : base;
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission("downloads.upload");
    if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          details: "Missing configuration.",
        },
        { status: 401 },
      );
    }

    const params = ParamsSchema.safeParse(await ctx.params);
    if (!params.success) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const item = await prisma.downloadItem.findUnique({
      where: { id: params.data.id },
      select: { id: true, key: true, type: true },
    });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (item.type !== "INTERNAL_FILE") {
      return NextResponse.json({ error: "Only internal file items can be uploaded" }, { status: 400 });
    }

    const ct = req.headers.get("content-type") ?? "";
    const isJson = ct.includes("application/json");

    if (isJson) {
      const body = (await req.json()) as {
        url: string;
        fileName: string;
        fileSize: number;
        fileType: string;
      };

      if (!body.url || !body.fileName) {
        return NextResponse.json({ error: "Missing url or fileName" }, { status: 400 });
      }

      const ext = safeExt(body.fileName);
      if (!ext) {
        return NextResponse.json({ error: "Unsupported file type. Allowed: .zip .rar .7z .exe .msi .dll .pdf .txt" }, { status: 400 });
      }

      const updated = await prisma.downloadItem.update({
        where: { id: item.id },
        data: {
          url: body.url,
          fileName: body.fileName,
          fileSize: body.fileSize,
          fileType: body.fileType,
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
        action: "DOWNLOAD_UPLOAD",
        entityType: "DOWNLOAD",
        entityId: item.id,
        actor: { id: user.id, email: user.email, role: user.role },
        request: req,
        metadata: { key: item.key, fileName: body.fileName, fileSize: body.fileSize },
      });

      return NextResponse.json(
        {
          item: {
            ...updated,
            lastUpdated: updated.lastUpdated ? updated.lastUpdated.toISOString() : null,
            updatedAt: updated.updatedAt.toISOString(),
          },
        },
        { status: 201 },
      );
    }

    const form = await req.formData().catch(() => null);
    if (!form) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const ext = safeExt(file.name);
    if (!ext) {
      return NextResponse.json({ error: "Unsupported file type. Allowed: .zip .rar .7z .exe .msi .dll .pdf .txt" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File is too large. Please upload a smaller file (max ${DOWNLOAD_UPLOAD_MAX_LABEL}).`,
        },
        { status: 413 },
      );
    }

    const downloadName = safeDownloadFilename(file.name);
    const name = `downloads/${item.key}/${downloadName}`;
    const contentType = file.type && file.type !== "" ? file.type : "application/octet-stream";

    const blob = await put(name, bytes, {
      access: "public",
      contentType,
      allowOverwrite: true,
    });

    const updated = await prisma.downloadItem.update({
      where: { id: item.id },
      data: {
        url: blob.downloadUrl ?? blob.url,
        fileName: file.name,
        fileSize: bytes.length,
        fileType: contentType,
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
      action: "DOWNLOAD_UPLOAD",
      entityType: "DOWNLOAD",
      entityId: item.id,
      actor: { id: user.id, email: user.email, role: user.role },
      request: req,
      metadata: { key: item.key, fileName: file.name, fileSize: bytes.length },
    });

    return NextResponse.json(
      {
        item: {
          ...updated,
          lastUpdated: updated.lastUpdated ? updated.lastUpdated.toISOString() : null,
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: "Upload failed", details: message }, { status: 500 });
  }
}

