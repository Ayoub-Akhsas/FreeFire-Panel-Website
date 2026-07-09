import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/sessionUser";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.downloadItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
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

