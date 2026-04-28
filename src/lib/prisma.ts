import { PrismaClient } from "@prisma/client";

type GlobalPrisma = typeof globalThis & {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

const g = globalThis as GlobalPrisma;

// Drop a dev singleton if it was created before the schema included newer models (e.g. PanelLicense),
// otherwise prisma.panelLicense is undefined and .findUnique throws.
if (
  process.env.NODE_ENV !== "production" &&
  g.prisma &&
  (typeof g.prisma.panelLicense === "undefined" || typeof g.prisma.ticket === "undefined")
) {
  g.prisma = undefined;
}

export const prisma = g.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  g.prisma = prisma;
}

