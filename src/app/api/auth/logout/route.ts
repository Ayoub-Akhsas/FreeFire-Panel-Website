import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/services/cookies";

export async function POST() {
  await clearAuthCookie();
  return NextResponse.json({ ok: true });
}

