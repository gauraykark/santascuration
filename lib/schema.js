import { z } from "zod";

export const GIFT_CATEGORIES = [
  "cozy",
  "craft",
  "tech",
  "books",
  "food",
  "outdoors",
  "games",
  "home",
  "style",
  "wildcard",
];

const scoreSchema = z.number().min(1).max(10);

const debateTurnSchema = z.object({
  elf: z.enum(["practical", "sentimental", "chaotic"]),
  line: z.string().trim().min(1).max(400),
});

export const giftFinderResponseSchema = z.object({
  giftIdeas: z
    .array(
      z.object({
        rank: z.number().int().min(1).max(6).optional(),
        name: z.string(),
        estimatedPrice: z.string(),
        numericPrice: z.number().nonnegative().optional(),
        overallScore: scoreSchema.optional(),
        ratings: z
          .object({
            thoughtfulness: scoreSchema,
            utility: scoreSchema,
            delight: scoreSchema,
          })
          .optional(),
        verdictTag: z.string().optional(),
        whyItFits: z.string(),
        searchQuery: z.string().optional(),
        category: z.enum(GIFT_CATEGORIES).optional().catch("wildcard"),
        championedBy: z
          .enum(["practical", "sentimental", "chaotic"])
          .optional()
          .catch(undefined),
      })
    )
    .min(3)
    .max(6),
  // Optional on purpose: if the AI's debate is malformed we rebuild one from the gifts
  // instead of failing the whole request.
  debate: z.array(debateTurnSchema).min(3).max(10).optional().catch(undefined),
  santaPick: z.object({
    giftName: z.string(),
    reason: z.string(),
  }),
});

export const giftFinderRequestSchema = z.object({
  interests: z
    .string()
    .trim()
    .min(2, "Tell Santa a little about what they love.")
    .max(300),
  budget: z
    .string()
    .trim()
    .min(1, "Set a budget ceiling.")
    .max(60),
  recipientName: z.string().trim().max(80).optional(),
  relationship: z.string().trim().max(80).optional(),
  occasion: z.string().trim().max(40).optional(),
  weights: z
    .object({
      utility: z.number().min(0).max(100),
      thoughtfulness: z.number().min(0).max(100),
      delight: z.number().min(0).max(100),
    })
    .optional(),
  nudge: z.string().trim().max(160).optional(),
  excludeGifts: z.array(z.string().trim().max(120)).max(25).optional(),
});
