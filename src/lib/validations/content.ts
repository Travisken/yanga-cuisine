import { z } from "zod";

export const availabilitySchema = z.enum([
  "available",
  "sold_out",
  "temporarily_unavailable",
  "limited",
  "pre_order",
  "seasonal",
]);

export const categoryDocSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullish(),
  imageUrl: z.string().nullish(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export const variationDocSchema = z.object({
  name: z.string().min(1),
  price: z.number().nonnegative(),
  description: z.string().nullish(),
  availability: availabilitySchema,
});

export const productDocSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  shortDescription: z.string().nullish(),
  description: z.string().nullish(),
  categoryId: z.string().min(1),
  price: z.number().nonnegative().nullable(),
  priceFrom: z.boolean().nullish(),
  imageUrl: z.string().nullish(),
  imageAlt: z.string().nullish(),
  variations: z.array(variationDocSchema).nullish(),
  availability: availabilitySchema,
  isBestSeller: z.boolean(),
  isActive: z.boolean(),
  displayOrder: z.number(),
  unverified: z.boolean().nullish(),
});

export const settingsDocSchema = z
  .object({
    businessName: z.string(),
    tagline: z.string(),
    description: z.string(),
    whatsappNumber: z.string(),
    phone: z.string(),
    instagramUrl: z.string(),
    facebookUrl: z.string(),
    tiktokUrl: z.string(),
    address: z.string(),
    mapsUrl: z.string(),
    openingHours: z.array(z.object({ label: z.string(), hours: z.string() })),
    deliveryInfo: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
  })
  .partial();

export const orderEnquirySchema = z.object({
  productId: z.string().min(1).max(120),
  variation: z.string().trim().max(60).optional(),
  quantity: z.number().int().min(1).max(20),
  notes: z.string().trim().max(300).optional(),
});

export type OrderEnquiryInput = z.infer<typeof orderEnquirySchema>;
