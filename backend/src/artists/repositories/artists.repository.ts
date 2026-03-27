import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class ArtistsRepository {
  async findById(artistId: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { id: artistId }
    });
  }

  async findByEmail(email: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { email }
    });
  }

  async findBySlug(slug: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { slug }
    });
  }

  async slugExists(slug: string, db: DbClient = prisma) {
    const artist = await db.artist.findUnique({
      where: { slug },
      select: { id: true }
    });

    return Boolean(artist);
  }
}

export const artistsRepository = new ArtistsRepository();
