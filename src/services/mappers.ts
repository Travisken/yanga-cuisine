import "server-only";
import { z } from "zod";
import { categoryDocSchema, productDocSchema } from "@/lib/validations/content";
import type { AdminGalleryItem, Announcement, Category, Product, Testimonial } from "@/types";

/** Validates a Firestore document and converts it to an app type. Returns null (and logs) if invalid. */
export function mapProduct(id: string, data: unknown): Product | null {
  const parsed = productDocSchema.safeParse(data);
  if (!parsed.success) {
    console.error(`Skipping invalid product ${id}`, parsed.error.flatten());
    return null;
  }
  const d = parsed.data;
  return {
    id,
    name: d.name,
    slug: d.slug,
    shortDescription: d.shortDescription || undefined,
    description: d.description || undefined,
    categoryId: d.categoryId,
    price: d.price,
    priceFrom: d.priceFrom ?? undefined,
    imageUrl: d.imageUrl || undefined,
    imageAlt: d.imageAlt || undefined,
    variations: d.variations?.map((v) => ({ ...v, description: v.description || undefined })),
    availability: d.availability,
    isBestSeller: d.isBestSeller,
    isActive: d.isActive,
    displayOrder: d.displayOrder,
    unverified: d.unverified ?? undefined,
  };
}

export function mapCategory(id: string, data: unknown): Category | null {
  const parsed = categoryDocSchema.safeParse(data);
  if (!parsed.success) {
    console.error(`Skipping invalid category ${id}`, parsed.error.flatten());
    return null;
  }
  const d = parsed.data;
  return {
    id,
    name: d.name,
    slug: d.slug,
    description: d.description ?? undefined,
    imageUrl: d.imageUrl ?? undefined,
    isActive: d.isActive,
    displayOrder: d.displayOrder,
  };
}

const galleryDoc = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().min(1),
  posterUrl: z.string().nullish(),
  alt: z.string(),
  caption: z.string().nullish(),
  shape: z.enum(["landscape", "portrait", "square"]),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export function mapGalleryItem(id: string, data: unknown): AdminGalleryItem | null {
  const parsed = galleryDoc.safeParse(data);
  if (!parsed.success) {
    console.error(`Skipping invalid gallery item ${id}`, parsed.error.flatten());
    return null;
  }
  const d = parsed.data;
  return {
    id,
    type: d.type,
    src: d.url,
    poster: d.posterUrl || undefined,
    alt: d.alt,
    caption: d.caption || undefined,
    shape: d.shape,
    isActive: d.isActive,
    displayOrder: d.displayOrder,
  };
}

const testimonialDoc = z.object({
  name: z.string().nullish(),
  text: z.string().min(1),
  rating: z.number().min(0).max(5).nullish(),
  photoUrl: z.string().nullish(),
  nameApproved: z.boolean().nullish(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export function mapTestimonial(id: string, data: unknown): Testimonial | null {
  const parsed = testimonialDoc.safeParse(data);
  if (!parsed.success) {
    console.error(`Skipping invalid testimonial ${id}`, parsed.error.flatten());
    return null;
  }
  const d = parsed.data;
  return {
    id,
    name: d.name ?? "",
    text: d.text,
    rating: d.rating ?? 0,
    photoUrl: d.photoUrl || undefined,
    nameApproved: d.nameApproved === true,
    isActive: d.isActive,
    displayOrder: d.displayOrder,
  };
}

const announcementDoc = z.object({
  type: z.enum(["event", "tickets", "sale", "news"]),
  title: z.string().min(1),
  message: z.string().nullish(),
  ctaMode: z.enum(["none", "link", "whatsapp"]).nullish(),
  ctaLabel: z.string().nullish(),
  ctaHref: z.string().nullish(),
  imageUrl: z.string().nullish(),
  eventAt: z.string().nullish(),
  venue: z.string().nullish(),
  priceNote: z.string().nullish(),
  startsAt: z.string().nullish(),
  endsAt: z.string().nullish(),
  showInBar: z.boolean().nullish(),
  showOnHome: z.boolean().nullish(),
  isActive: z.boolean(),
  displayOrder: z.number(),
  updatedAt: z.unknown().optional(),
});

export function mapAnnouncement(id: string, data: unknown): Announcement | null {
  const parsed = announcementDoc.safeParse(data);
  if (!parsed.success) {
    console.error(`Skipping invalid announcement ${id}`, parsed.error.flatten());
    return null;
  }
  const d = parsed.data;
  const stamp = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    type: d.type,
    title: d.title,
    message: d.message ?? "",
    ctaMode: d.ctaMode ?? "none",
    ctaLabel: d.ctaLabel ?? "",
    ctaHref: d.ctaHref ?? "",
    imageUrl: d.imageUrl ?? "",
    eventAt: d.eventAt || null,
    venue: d.venue ?? "",
    priceNote: d.priceNote ?? "",
    startsAt: d.startsAt || null,
    endsAt: d.endsAt || null,
    showInBar: d.showInBar ?? true,
    showOnHome: d.showOnHome ?? true,
    isActive: d.isActive,
    displayOrder: d.displayOrder,
    rev: typeof stamp?.toMillis === "function" ? stamp.toMillis() : 0,
  };
}
