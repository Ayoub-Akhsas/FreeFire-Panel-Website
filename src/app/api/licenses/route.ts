import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import {
  createPanelLicense,
  panelLicenseToEntry,
} from "@/lib/licenses/panelLicenseService";

const KeyFormatSchema = z.object({
  prefix: z.string().optional(),
  segmentCount: z.number().int().min(1).max(16).optional(),
  segmentLength: z.number().int().min(2).max(12).optional(),
  separator: z.string().max(3).optional(),
  uppercase: z.boolean().optional(),
});

const CreateSchema = z.object({
  explicitKey: z.string().nullable().optional(),
  keyFormat: KeyFormatSchema.optional(),
  email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  subscription: z.string().min(1).max(120),
  deviceLimit: z.number().int(),
  unlimitedDevices: z.boolean(),
  expiryAmount: z.number().int().min(0),
  expiryUnit: z.enum(["days", "weeks", "months"]),
  freezeExpiryUntilFirstActivation: z.boolean(),
  disableUserPanelAccess: z.boolean(),
  note: z.union([z.string().max(2000), z.null()]).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await prisma.panelLicense.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ licenses: rows.map(panelLicenseToEntry) });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const json = await req.json().catch(() => null);
    const parsed = CreateSchema.safeParse(json);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json({ error: first?.message ?? "Invalid input" }, { status: 400 });
    }

    const p = parsed.data;
    const emailRaw = p.email;
    const email =
      emailRaw === undefined || emailRaw === null || emailRaw === ""
        ? null
        : emailRaw.trim();

    const lic = await createPanelLicense({
      explicitKey: p.explicitKey ?? null,
      keyFormat: p.keyFormat,
      email,
      subscription: p.subscription.trim(),
      deviceLimit: p.deviceLimit,
      unlimitedDevices: p.unlimitedDevices,
      expiryAmount: p.expiryAmount,
      expiryUnit: p.expiryUnit,
      freezeExpiryUntilFirstActivation: p.freezeExpiryUntilFirstActivation,
      disableUserPanelAccess: p.disableUserPanelAccess,
      note: p.note?.trim() || null,
    });

    return NextResponse.json({ license: panelLicenseToEntry(lic) }, { status: 201 });
  } catch (e: unknown) {
    console.error("[POST /api/licenses]", e);
    if (e instanceof Error && (e as Error & { code?: string }).code === "DUPLICATE_KEY") {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        return NextResponse.json({ error: "That license key already exists." }, { status: 409 });
      }
      if (e.code === "P2021") {
        return NextResponse.json(
          {
            error:
              "License tables are missing. From the project folder run: npx prisma migrate dev",
          },
          { status: 503 },
        );
      }
    }
    if (e instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json(
        {
          error:
            "Cannot connect to the database. Start PostgreSQL, set DATABASE_URL in .env, then run: npx prisma migrate dev",
        },
        { status: 503 },
      );
    }
    const detail = e instanceof Error ? e.message : String(e);
    const isDev = process.env.NODE_ENV === "development";
    return NextResponse.json(
      {
        error: isDev ? `Could not create license: ${detail}` : "Could not create license",
      },
      { status: 500 },
    );
  }
}
