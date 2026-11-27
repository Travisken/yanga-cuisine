import { z } from "zod";

const cloudImage = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//.test(v), "Use the image uploader");

const href = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^\/\S*$/.test(v) || /^https:\/\/\S+$/.test(v), "Use a page like /menu or a full link starting with https://");

export const homepageFieldsSchema = z.object({
  heroHeadline: z.string().trim().min(2, "Enter a headline").max(80, "Keep it under 80 characters"),
  heroDescription: z.string().trim().max(240, "Keep it under 240 characters"),
  heroPrimaryLabel: z.string().trim().min(1, "Enter button text").max(30),
  heroSecondaryLabel: z.string().trim().min(1, "Enter button text").max(30),
  heroImageUrl: cloudImage,
  heroImageAlt: z.string().trim().max(140),
  introHeading: z.string().trim().min(2, "Enter a heading").max(100),
  introBody: z.string().trim().min(10, "Write a short introduction").max(600, "Keep it under 600 characters"),
  introImageUrl: cloudImage,
  promoActive: z.boolean(),
  promoHeading: z.string().trim().max(80),
  promoDescription: z.string().trim().max(240),
  promoCtaLabel: z.string().trim().max(30),
  promoCtaHref: href,
  promoImageUrl: cloudImage,
});

export const homepageInputSchema = homepageFieldsSchema.superRefine((v, ctx) => {
  if (!v.promoActive) return;
  const need = (key: "promoHeading" | "promoCtaLabel" | "promoCtaHref", message: string) => {
    if (!v[key]) ctx.addIssue({ code: "custom", path: [key], message });
  };
  need("promoHeading", "Enter a heading to show the banner");
  need("promoCtaLabel", "Enter button text");
  need("promoCtaHref", "Enter where the button goes");
});

export const homepageDocSchema = homepageFieldsSchema.partial();
export type HomepageInput = z.infer<typeof homepageFieldsSchema>;
