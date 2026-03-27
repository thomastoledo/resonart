import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/infrastructure/prisma/client.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

class PublicCampaignRepository {
  async findArtistBySlug(slug: string, db: DbClient = prisma) {
    return db.artist.findUnique({
      where: { slug }
    });
  }

  async findSessionByTokenHash(artistId: string, tokenHash: string, db: DbClient = prisma) {
    return db.publicSession.findFirst({
      where: {
        artistId,
        tokenHash
      }
    });
  }

  async createSession(artistId: string, tokenHash: string, db: DbClient = prisma) {
    return db.publicSession.create({
      data: {
        artistId,
        tokenHash
      }
    });
  }

  async touchSession(sessionId: string, db: DbClient = prisma) {
    return db.publicSession.update({
      where: { id: sessionId },
      data: { lastSeenAt: new Date() }
    });
  }

  async listUnseenArtworks(artistId: string, publicSessionId: string, db: DbClient = prisma) {
    return db.artwork.findMany({
      where: {
        artistId,
        isArchived: false,
        interactions: {
          none: {
            publicSessionId
          }
        }
      },
      orderBy: { createdAt: "asc" }
    });
  }

  async findActiveArtworkForArtist(artworkId: string, artistId: string, db: DbClient = prisma) {
    return db.artwork.findFirst({
      where: {
        id: artworkId,
        artistId,
        isArchived: false
      }
    });
  }
}

export const publicCampaignRepository = new PublicCampaignRepository();
