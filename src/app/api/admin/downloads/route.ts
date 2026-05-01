import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/rbac";

export async function GET() {
  const user = await requirePermission("downloads.view");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const items = await prisma.downloadItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      key: true,
      title: true,
      description: true,
      type: true,
      url: true,
      fileName: true,
      fileSize: true,
      fileType: true,
      icon: true,
      version: true,
      lastUpdated: true,
      isActive: true,
      sortOrder: true,
      downloadCount: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({
    items: items.map((i) => ({
      ...i,
      lastUpdated: i.lastUpdated ? i.lastUpdated.toISOString() : null,
      createdAt: i.createdAt.toISOString(),
      updatedAt: i.updatedAt.toISOString(),
    })),
  });
}

