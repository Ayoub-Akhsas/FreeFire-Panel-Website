import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.downloadItem.findMany({
    where: { isActive: true },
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
      sortOrder: true,
    },
  });

  return NextResponse.json({
    items: items.map((i) => ({
      ...i,
      lastUpdated: i.lastUpdated ? i.lastUpdated.toISOString() : null,
    })),
  });
}

