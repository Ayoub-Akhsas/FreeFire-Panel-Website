import { NextResponse } from "next/server";
import { getAuthCookie } from "@/services/cookies";
import { verifyAccessToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const token = await getAuthCookie();
  if (!token) return NextResponse.json({ user: null }, { status: 200 });

  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, createdAt: true },
    });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}

