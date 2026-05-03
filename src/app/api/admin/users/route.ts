import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logAuditAction } from "@/lib/audit";
import { requirePermission } from "@/lib/rbac";

const CreateSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(2)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores"),
  password: z.string().min(8).max(200),
  name: z.string().max(120).optional().nullable(),
  role: z.enum(["OWNER", "ADMIN", "SUPPORT", "MODERATOR", "CLIENT"]).optional(),
});

export async function GET(req: Request) {
  const user = await requirePermission("users.view");
  if (!user) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  const sortRaw = searchParams.get("sort");
  const sort = sortRaw === "email" || sortRaw === "name" ? sortRaw : "username";

  const orderBy =
    sort === "email"
      ? ({ email: "asc" } satisfies Prisma.UserOrderByWithRelationInput)
      : sort === "name"
        ? ({ name: "asc" } satisfies Prisma.UserOrderByWithRelationInput)
        : ({ username: "asc" } satisfies Prisma.UserOrderByWithRelationInput);

  const where: Prisma.UserWhereInput =
    q.length > 0
      ? {
          OR: [
            { username: { contains: q, mode: "insensitive" } },
            { name: { contains: q, mode: "insensitive" } },
          ],
        }
      : {};

  const users = await prisma.user.findMany({
    where,
    orderBy,
    take: 500,
    select: {
      id: true,
      email: true,
      username: true,
      name: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      sessions: {
        take: 1,
        orderBy: { lastSeenAt: "desc" },
        select: { ipAddress: true, lastSeenAt: true, deviceLabel: true },
      },
      _count: {
        select: { sessions: true },
      },
    },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      username: u.username,
      name: u.name,
      role: u.role,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      lastLoginIp: u.sessions[0]?.ipAddress ?? null,
      lastSeenAt: u.sessions[0]?.lastSeenAt ?? null,
      deviceCount: u._count.sessions,
    })),
  });
}

export async function POST(req: Request) {
  const actor = await requirePermission("users.create");
  if (!actor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const json = await req.json().catch(() => null);
    const parsed = CreateSchema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const { email, username, password, name, role } = parsed.data;
    if (role === "OWNER" && actor.role !== "OWNER") {
      return NextResponse.json({ error: "Only OWNER can assign OWNER role" }, { status: 403 });
    }
    const usernameNorm = username.toLowerCase();

    const passwordHash = await bcrypt.hash(password, 12);
    const createdUser = await prisma.user.create({
      data: {
        email,
        username: usernameNorm,
        name: name?.trim() || null,
        passwordHash,
        role: role ?? "CLIENT",
      },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    void logAuditAction({
      action: "USER_CREATE",
      entityType: "USER",
      entityId: createdUser.id,
      actor,
      targetUserId: createdUser.id,
      request: req,
      metadata: { email: createdUser.email, username: createdUser.username, role: createdUser.role },
    });

    return NextResponse.json({ user: createdUser }, { status: 201 });
  } catch (e: unknown) {
    console.error("[POST /api/admin/users]", e);
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json(
        { error: "That email or username is already in use" },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Could not create user" }, { status: 500 });
  }
}
