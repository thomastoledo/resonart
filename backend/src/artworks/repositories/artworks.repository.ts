import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class ArtworksRepository {
  async listByArtist(artistId: string, db: DbClient = prisma) {
    return db.artwork.findMany({
      where: { artistId },
      orderBy: { createdAt: "desc" }
    });
  }

  async createArtwork(
    input: { artistId: string; title: string; imageUrl: string; description?: string | null },
    db: DbClient = prisma
  ) {
    return db.artwork.create({
      data: input
    });
  }

  async findOwnedArtwork(artistId: string, artworkId: string, db: DbClient = prisma) {
    return db.artwork.findFirst({
      where: {
        id: artworkId,
        artistId
      }
    });
  }

  async updateArtwork(
    artworkId: string,
    data: Prisma.ArtworkUpdateInput,
    db: DbClient = prisma
  ) {
    return db.artwork.update({
      where: { id: artworkId },
      data
    });
  }
}

export const artworksRepository = new ArtworksRepository();
