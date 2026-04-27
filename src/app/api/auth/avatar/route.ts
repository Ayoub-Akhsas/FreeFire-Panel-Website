import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/sessionUser";
import { prisma } from "@/lib/prisma";
import { del, put } from "@vercel/blob";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        {
          error: "Missing BLOB_READ_WRITE_TOKEN",
          details:
            "Set BLOB_READ_WRITE_TOKEN in your environment (Vercel Project Settings → Environment Variables).",
        },
        { status: 500 },
      );
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
    }

    const mime = file.type || "application/octet-stream";
    const ext = ALLOWED.get(mime);
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Use JPEG, PNG, WebP, or GIF." },
        { status: 400 },
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const name = `${session.id}-${randomBytes(8).toString("hex")}${ext}`;

    const blob = await put(`avatars/${name}`, buf, {
      access: "public",
      contentType: mime,
    });

    const prevUrl = session.avatarUrl ?? null;
    await prisma.user.update({
      where: { id: session.id },
      data: { avatarUrl: blob.url },
    });

    // Best-effort cleanup for previous blob avatar.
    if (prevUrl && (prevUrl.startsWith("http://") || prevUrl.startsWith("https://"))) {
      try {
        await del(prevUrl);
      } catch {
        /* ignore cleanup issues */
      }
    }

    return NextResponse.json({ avatarUrl: blob.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: "Upload failed", details: message }, { status: 500 });
  }
}
