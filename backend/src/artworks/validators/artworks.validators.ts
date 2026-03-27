import { z } from "zod";

const titleSchema = z.string().trim().min(2).max(120);
const imageUrlSchema = z.string().url();
const descriptionSchema = z.string().trim().max(1000).optional().nullable();

export const createArtworkSchema = z.object({
  title: titleSchema,
  imageUrl: imageUrlSchema,
  description: descriptionSchema
});

export const updateArtworkParamsSchema = z.object({
  id: z.string().cuid()
});

export const updateArtworkSchema = z
  .object({
    title: titleSchema.optional(),
    imageUrl: imageUrlSchema.optional(),
    description: descriptionSchema,
    isArchived: z.boolean().optional()
  })
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: "At least one field must be provided."
  });
