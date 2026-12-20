import z from "zod"

export const createPostScehma = z.object({
  text: z.string().optional(),
  imageUrl: z.string().optional()
}).refine((data) => Boolean(data.text || data.imageUrl), { // makes sure that if both fields are optional, either one of these are present
  message: "Either text or phone is required",
});
