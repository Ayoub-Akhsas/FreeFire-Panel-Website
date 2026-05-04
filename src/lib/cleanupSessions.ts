import { prisma } from "./prisma";

/**
 * Deletes UserSession records that are older than 30 days.
 * Returns the number of sessions deleted.
 */
export async function cleanupOldSessions(): Promise<number> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  console.log(`Starting session cleanup. Deleting sessions older than ${thirtyDaysAgo.toISOString()}`);

  try {
    const result = await prisma.userSession.deleteMany({
      where: {
        createdAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    console.log(`Successfully deleted ${result.count} old sessions.`);
    return result.count;
  } catch (error) {
    console.error("Error during session cleanup:", error);
    throw error;
  }
}
