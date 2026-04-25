import { NextResponse } from "next/server";
import { z } from "zod";
import { authlyxInit, authlyxRegister } from "@/lib/authlyx";
import { requireAdmin } from "@/lib/requireAdmin";

const BodySchema = z.object({
  username: z.string().min(1).max(128),
  password: z.string().min(1).max(256),
  licenseKey: z.string().min(1).max(512),
  email: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? null : v),
    z.union([z.null(), z.string().email()]),
  ),
});

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { success: false, message: first?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { username, password, licenseKey, email: emailNorm } = parsed.data;

  const init = await authlyxInit();
  if (!init.ok) {
    return NextResponse.json({ success: false, message: init.message, code: init.code }, { status: 502 });
  }

  const reg = await authlyxRegister(init.sessionId, {
    username,
    password,
    licenseKey,
    email: emailNorm,
  });

  if (!reg.ok) {
    return NextResponse.json({ success: false, message: reg.message, code: reg.code }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: "Registered on AuthlyX" });
}
