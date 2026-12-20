import z from "zod"

export const createCommentSchema = z.object({
  text: z.string().trim().min(1),
});

export const feedQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const createPostScehma = z.object({
  text: z.string().trim().optional(),
  imageUrl: z.string().trim().optional()
}).refine((data) => Boolean(data.text || data.imageUrl), { // makes sure that if both fields are optional, either one of these are present
  message: "Either text or image is required",
});
