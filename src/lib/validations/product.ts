import { z } from "zod";
import { availabilitySchema } from "./content";

export const variationInputSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(60),
  price: z.number({ error: "Enter a price" }).int("Use whole naira").min(0, "Price cannot be negative"),
  description: z.string().trim().max(120).default(""),
  availability: availabilitySchema,
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name").max(80),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .or(z.literal("")),
  shortDescription: z.string().trim().max(160, "Keep it under 160 characters").default(""),
  description: z.string().trim().max(1500).default(""),
  price: z.number({ error: "Enter a valid price" }).int("Use whole naira").min(0).nullable(),
  priceFrom: z.boolean(),
  categoryId: z.string().min(1, "Choose a category"),
  isBestSeller: z.boolean(),
  isActive: z.boolean(),
  displayOrder: z.number({ error: "Enter a number" }).int().min(0).max(9999),
  availability: availabilitySchema,
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//.test(v), "Use the image uploader"),
  imageAlt: z.string().trim().max(140).default(""),
  variations: z
    .array(variationInputSchema)
    .max(12)
    .refine((v) => new Set(v.map((x) => x.name.toLowerCase())).size === v.length, "Option names must be different"),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}
