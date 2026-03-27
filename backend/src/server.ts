import { createApp } from "@/app.js";
import { env } from "@/infrastructure/config/env.js";
import { logger } from "@/infrastructure/logger/logger.js";
import { prisma } from "@/infrastructure/prisma/client.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "Resonart backend listening");
});

const shutdown = async () => {
  logger.info("Shutting down Resonart backend");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
