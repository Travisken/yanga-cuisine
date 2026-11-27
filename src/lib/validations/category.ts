import { z } from "zod";

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Enter a category name").max(60),
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .or(z.literal("")),
  description: z.string().trim().max(200, "Keep it under 200 characters").default(""),
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//.test(v), "Use the image uploader"),
  displayOrder: z.number({ error: "Enter a number" }).int().min(0).max(9999),
  isActive: z.boolean(),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
