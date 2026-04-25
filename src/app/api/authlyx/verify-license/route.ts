import { NextResponse } from "next/server";
import { z } from "zod";
import { authlyxInit, authlyxLicenseLogin } from "@/lib/authlyx";
import { requireAdmin } from "@/lib/requireAdmin";

const BodySchema = z.object({
  licenseKey: z.string().min(1).max(2048),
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

  const init = await authlyxInit();
  if (!init.ok) {
    return NextResponse.json({ success: false, message: init.message, code: init.code }, { status: 502 });
  }

  const login = await authlyxLicenseLogin(init.sessionId, parsed.data.licenseKey);
  if (!login.ok) {
    return NextResponse.json({ success: false, message: login.message, code: login.code }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: "License verified with AuthlyX" });
}
