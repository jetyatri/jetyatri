import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
try {
  if ((await prisma.hotel.count()) === 0) execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
} catch (err) {
  console.warn("Seed skipped:", err.message);
} finally {
  await prisma.$disconnect();
}
