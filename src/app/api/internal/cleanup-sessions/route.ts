import { NextResponse } from "next/server";
import { cleanupOldSessions } from "@/lib/cleanupSessions";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    
    // Expect Bearer <CLEANUP_SECRET>
    const token = authHeader?.split(" ")[1];
    
    if (!process.env.CLEANUP_SECRET) {
      console.warn("CLEANUP_SECRET is not configured.");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    if (token !== process.env.CLEANUP_SECRET) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const deletedCount = await cleanupOldSessions();
    return NextResponse.json({ deleted: deletedCount });
  } catch (error) {
    console.error("Failed to clean up sessions via cron endpoint:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
