import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  __jetYatriPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.__jetYatriPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__jetYatriPrisma = prisma;
}
