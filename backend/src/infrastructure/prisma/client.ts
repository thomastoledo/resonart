import { PrismaClient } from "@prisma/client";
import { env } from "@/infrastructure/config/env.js";

declare global {
  // eslint-disable-next-line no-var
  var __resonartPrisma__: PrismaClient | undefined;
}

export const prisma =
  globalThis.__resonartPrisma__ ??
  new PrismaClient({
    log: env.isDevelopment ? ["warn", "error"] : ["error"]
  });

if (!env.isProduction) {
  globalThis.__resonartPrisma__ = prisma;
}
