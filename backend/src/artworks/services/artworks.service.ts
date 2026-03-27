import { artworksRepository } from "@/artworks/repositories/artworks.repository.js";
import { sanitizeOptionalText, sanitizeText } from "@/infrastructure/utils/sanitize.js";
import { AppError } from "@/infrastructure/utils/errors.js";

class ArtworksService {
  async listArtworks(artistId: string) {
    return artworksRepository.listByArtist(artistId);
  }

  async createArtwork(
    artistId: string,
    input: { title: string; imageUrl: string; description?: string | null }
  ) {
    return artworksRepository.createArtwork({
      artistId,
      title: sanitizeText(input.title),
      imageUrl: input.imageUrl.trim(),
      description: sanitizeOptionalText(input.description)
    });
  }

  async updateArtwork(
    artistId: string,
    artworkId: string,
    input: { title?: string; imageUrl?: string; description?: string | null; isArchived?: boolean }
  ) {
    const artwork = await artworksRepository.findOwnedArtwork(artistId, artworkId);

    if (!artwork) {
      throw new AppError(404, "ARTWORK_NOT_FOUND", "Artwork was not found.");
    }

    return artworksRepository.updateArtwork(artwork.id, {
      title: input.title ? sanitizeText(input.title) : undefined,
      imageUrl: input.imageUrl?.trim(),
      description:
        input.description !== undefined ? sanitizeOptionalText(input.description) : undefined,
      isArchived: input.isArchived
    });
  }

  async getArtwork(artistId: string, artworkId: string) {
    const artwork = await artworksRepository.findOwnedArtwork(artistId, artworkId);
    if (!artwork) {
      throw new AppError(404, "ARTWORK_NOT_FOUND", "Artwork was not found.");
    }

    return artwork;
  }
}

export const artworksService = new ArtworksService();
