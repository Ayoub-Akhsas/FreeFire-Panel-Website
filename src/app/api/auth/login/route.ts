import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { signAccessToken } from "@/lib/auth";
import { normalizeRole } from "@/lib/permissions";
import { attachAuthCookie } from "@/services/cookies";
import crypto from "node:crypto";
import { checkEnvironment } from "@/lib/env";

const BodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

function firstForwardedIp(h: string | null): string | null {
  if (!h) return null;
  const first = h.split(",")[0]?.trim();
  if (!first) return null;
  return first.replace(/^\[|\]$/g, "");
}

function getClientIp(req: Request): string | null {
  const xff = firstForwardedIp(req.headers.get("x-forwarded-for"));
  if (xff) return xff;
  const xri = req.headers.get("x-real-ip")?.trim();
  if (xri) return xri;
  return null;
}

function guessDeviceLabel(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  const os =
    ua.includes("windows") ? "Windows" : ua.includes("mac os") ? "macOS" : ua.includes("android") ? "Android" : ua.includes("iphone") || ua.includes("ipad") ? "iOS" : ua.includes("linux") ? "Linux" : "Unknown OS";
  const browser =
    ua.includes("edg/") ? "Edge" : ua.includes("chrome/") && !ua.includes("chromium") ? "Chrome" : ua.includes("firefox/") ? "Firefox" : ua.includes("safari/") && !ua.includes("chrome/") ? "Safari" : "Unknown Browser";
  return `${os} · ${browser}`;
}

export async function POST(req: Request) {
  if (!checkEnvironment()) {
    return NextResponse.json({ error: "Internal Server Error", details: "Server configuration error" }, { status: 500 });
  }

  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  try {
    const userAgent = req.headers.get("user-agent")?.slice(0, 4096) ?? null;
    const ipAddress = getClientIp(req);
    const deviceId = crypto
      .createHash("sha256")
      .update(userAgent ?? "unknown")
      .digest("hex")
      .slice(0, 40);
    const deviceLabel = userAgent ? guessDeviceLabel(userAgent) : null;

    await prisma.userSession.upsert({
      where: { userId_deviceId: { userId: user.id, deviceId } },
      create: {
        userId: user.id,
        deviceId,
        ipAddress,
        userAgent,
        deviceLabel,
        lastSeenAt: new Date(),
      },
      update: {
        ipAddress,
        userAgent,
        deviceLabel,
        lastSeenAt: new Date(),
      },
    });
  } catch (e) {
    console.error("[POST /api/auth/login] session tracking failed", e);
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  const res = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  });
  attachAuthCookie(res, token);

  void logAuditAction({
    action: "AUTH_LOGIN",
    entityType: "AUTH",
    entityId: user.id,
    actor: { id: user.id, email: user.email, role: normalizeRole(user.role) },
    request: req,
  });

  return res;
}
