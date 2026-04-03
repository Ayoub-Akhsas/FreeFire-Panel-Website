import { randomBytes } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/sessionUser";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

function publicPathFromUrl(url: string) {
  if (!url.startsWith("/uploads/")) return null;
  return path.join(process.cwd(), "public", url.replace(/^\//, ""));
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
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
  const dir = path.join(process.cwd(), "public", "uploads", "avatars");
  await mkdir(dir, { recursive: true });

  const prevPath = session.avatarUrl ? publicPathFromUrl(session.avatarUrl) : null;
  const name = `${session.id}-${randomBytes(8).toString("hex")}${ext}`;
  const relative = `/uploads/avatars/${name}`;
  const full = path.join(dir, name);

  await writeFile(full, buf);

  try {
    await prisma.user.update({
      where: { id: session.id },
      data: { avatarUrl: relative },
    });
    if (prevPath) {
      try {
        await unlink(prevPath);
      } catch {
        /* ignore missing file */
      }
    }
    return NextResponse.json({ avatarUrl: relative });
  } catch (e) {
    try {
      await unlink(full);
    } catch {
      /* ignore */
    }
    throw e;
  }
}
