import { NextResponse } from "next/server";
import { logAuditAction } from "@/lib/audit";
import { getSessionUser } from "@/lib/sessionUser";
import { attachClearAuthCookie } from "@/services/cookies";

export async function POST(req: Request) {
  const session = await getSessionUser();
  const res = NextResponse.json({ ok: true });
  if (session) {
    void logAuditAction({
      action: "AUTH_LOGOUT",
      entityType: "AUTH",
      entityId: session.id,
      actor: { id: session.id, email: session.email, role: session.role },
      request: req,
    });
  }
  attachClearAuthCookie(res);
  return res;
}

