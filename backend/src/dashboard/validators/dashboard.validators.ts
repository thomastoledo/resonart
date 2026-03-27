import { z } from "zod";

export const artworkParamsSchema = z.object({
  id: z.string().cuid()
});
