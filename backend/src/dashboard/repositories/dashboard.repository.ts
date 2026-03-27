import { prisma } from "@/infrastructure/prisma/client.js";

class DashboardRepository {
  async getArtistSummary(artistId: string) {
    const [activeArtworks, publicSessions, interactions] = await Promise.all([
      prisma.artwork.count({
        where: {
          artistId,
          isArchived: false
        }
      }),
      prisma.publicSession.count({
        where: { artistId }
      }),
      prisma.feedbackInteraction.findMany({
        where: {
          artwork: {
            artistId
          }
        },
        select: {
          id: true,
          interactionType: true
        }
      })
    ]);

    return {
      activeArtworks,
      publicSessions,
      interactions
    };
  }

  async getArtistArtworksWithInteractions(artistId: string) {
    return prisma.artwork.findMany({
      where: { artistId },
      orderBy: { createdAt: "desc" },
      include: {
        interactions: {
          select: {
            id: true,
            interactionType: true
          }
        }
      }
    });
  }

  async getArtworkWithInteractions(artistId: string, artworkId: string) {
    return prisma.artwork.findFirst({
      where: {
        id: artworkId,
        artistId
      },
      include: {
        interactions: {
          orderBy: { createdAt: "desc" }
        }
      }
    });
  }
}

export const dashboardRepository = new DashboardRepository();
