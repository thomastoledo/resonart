import { artistsRepository } from "@/artists/repositories/artists.repository.js";
import { buildSlugCandidates } from "@/infrastructure/utils/slug.js";

class ArtistsService {
  async generateUniqueSlug(seed: string) {
    const candidates = buildSlugCandidates(seed);

    for (const candidate of candidates) {
      if (!(await artistsRepository.slugExists(candidate))) {
        return candidate;
      }
    }

    let suffix = 1;
    while (await artistsRepository.slugExists(`${candidates[0]}-${suffix}`)) {
      suffix += 1;
    }

    return `${candidates[0]}-${suffix}`;
  }
}

export const artistsService = new ArtistsService();
