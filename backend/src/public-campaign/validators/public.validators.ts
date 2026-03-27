import { z } from "zod";

export const publicSessionSchema = z.object({
  slug: z.string().trim().min(3).max(80)
});

export const publicSlugParamsSchema = z.object({
  slug: z.string().trim().min(3).max(80)
});

export const publicInteractionSchema = z
  .object({
    artworkId: z.string().cuid(),
    interactionType: z.enum(["SKIP", "FEEDBACK"]),
    text: z.string().trim().max(3000).optional().nullable(),
    priceRange: z.enum(["UNDER_500", "BETWEEN_500_1500", "BETWEEN_1500_5000", "ABOVE_5000"]).optional().nullable(),
    purchaseIntent: z.boolean().optional().nullable()
  })
  .superRefine((value, context) => {
    if (value.interactionType === "FEEDBACK" && (!value.text || value.text.trim().length === 0)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Text feedback is required when resonance is shared.",
        path: ["text"]
      });
    }
  });
