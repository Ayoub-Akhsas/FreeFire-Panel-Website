import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { signAccessToken } from "@/lib/auth";
import { normalizeRole } from "@/lib/permissions";
import { attachAuthCookie } from "@/services/cookies";

const BodySchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores"),
  password: z.string().min(8).max(200),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const { email, username, password } = parsed.data;
    const usernameNorm = username.toLowerCase();

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const existingUsername = await prisma.user.findUnique({
      where: { username: usernameNorm },
    });
    if (existingUsername) {
      return NextResponse.json({ error: "Username already taken" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        username: usernameNorm,
        name: username,
        passwordHash,
      },
      select: { id: true, email: true, username: true, name: true, role: true, avatarUrl: true },
    });

    const token = signAccessToken({
      id: user.id,
      email: user.email,
      name: user.name ?? user.username ?? undefined,
      role: user.role,
    });

    const res = NextResponse.json({ user });
    attachAuthCookie(res, token);

    void logAuditAction({
      action: "AUTH_REGISTER",
      entityType: "AUTH",
      entityId: user.id,
      actor: { id: user.id, email: user.email, role: normalizeRole(user.role) },
      request: req,
    });

    return res;
  } catch (e: unknown) {
    console.error("[POST /api/auth/register]", e);

    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        return NextResponse.json(
          { error: "That email or username is already registered" },
          { status: 409 },
        );
      }
      if (e.code === "P2022") {
        return NextResponse.json(
          {
            error:
              "Database is out of date. Run: npx prisma migrate deploy — then restart the dev server.",
          },
          { status: 500 },
        );
      }
    }

    if (e instanceof Error && e.message.includes("JWT_SECRET")) {
      return NextResponse.json(
        {
          error:
            "Server misconfiguration: set JWT_SECRET in your .env file (see .env.example).",
        },
        { status: 500 },
      );
    }

    const isDev = process.env.NODE_ENV === "development";
    const detail =
      isDev && e instanceof Error ? e.message : "Registration could not be completed. Please try again.";

    return NextResponse.json({ error: detail }, { status: 500 });
  }
}

