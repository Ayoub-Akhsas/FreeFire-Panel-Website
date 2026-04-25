import { NextResponse } from "next/server";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { randomBytes } from "crypto";
import { requireAdmin } from "@/lib/requireAdmin";

export const runtime = "nodejs";

function safeExtFromType(type: string): string {
  const t = type.toLowerCase();
  if (t === "image/png") return "png";
  if (t === "image/jpeg") return "jpg";
  if (t === "image/webp") return "webp";
  if (t === "image/gif") return "gif";
  return "bin";
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image uploads are supported" }, { status: 400 });
  }

  const ext = safeExtFromType(file.type);
  if (ext === "bin") {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Image too large (max 5MB)" }, { status: 413 });
  }

  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  // Use posix for URLs (Windows path.join uses backslashes)
  const relDirUrl = path.posix.join("uploads", "products");
  const absDir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(absDir, { recursive: true });
  await writeFile(path.join(absDir, name), bytes);

  return NextResponse.json({ url: `/${relDirUrl}/${name}` }, { status: 201 });
}

