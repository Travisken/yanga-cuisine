import { z } from "zod";

const link = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Use a full link starting with https://");

const squash = (v: string) => v.replace(/[\s-]/g, "");

export const settingsInputSchema = z.object({
  businessName: z.string().trim().min(2, "Enter the business name").max(80),
  tagline: z.string().trim().max(80),
  description: z.string().trim().max(300, "Keep it under 300 characters"),
  whatsappNumber: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\+?[1-9]\d{7,14}$/.test(squash(v)),
      "Use international format with the country code, for example +2348012345678 (no leading 0)",
    )
    .transform(squash),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[\d\s-]{7,20}$/.test(v), "Enter a valid phone number"),
  instagramUrl: link,
  facebookUrl: link,
  tiktokUrl: link,
  address: z.string().trim().max(200),
  mapsUrl: link,
  openingHours: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Enter the days").max(40),
        hours: z.string().trim().min(1, "Enter the hours").max(40),
      }),
    )
    .max(10),
  deliveryInfo: z.string().trim().max(400),
  seoTitle: z.string().trim().max(70, "Keep it under 70 characters"),
  seoDescription: z.string().trim().max(160, "Keep it under 160 characters"),
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;
