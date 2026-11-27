import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultSettings } from "@/config/site";
import { categories as seedCategories, products as seedProducts } from "@/data/seed";
import { getDb } from "@/lib/firebase/admin";
import { defaultHomepage } from "@/config/homepage";
import { settingsDocSchema } from "@/lib/validations/content";
import { homepageDocSchema } from "@/lib/validations/homepage";
import { galleryItems as fallbackGallery } from "@/data/gallery";
import { mapCategory, mapGalleryItem, mapProduct, mapTestimonial } from "./mappers";
import type { Category, GalleryItem, HomepageContent, Product, SiteSettings, Testimonial } from "@/types";

/*
  Public content reads. Source of truth is Firestore once credentials are set.
  With no credentials (local development) the provisional seed data is used.
  Tags let admin actions refresh the public site: settings, categories, products.
*/

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");

  const db = getDb();
  if (!db) return defaultSettings;
  const snap = await db.doc("settings/business").get();
  if (!snap.exists) return defaultSettings;
  const parsed = settingsDocSchema.safeParse(snap.data());
  if (!parsed.success) {
    console.error("Invalid settings document", parsed.error.flatten());
    return defaultSettings;
  }
  return { ...defaultSettings, ...parsed.data };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");

  const db = getDb();
  if (!db) return seedCategories;
  const snap = await db.collection("categories").where("isActive", "==", true).orderBy("displayOrder").get();
  return snap.docs.flatMap((doc) => mapCategory(doc.id, doc.data()) ?? []);
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const db = getDb();
  if (!db) return seedProducts;
  const snap = await db.collection("products").where("isActive", "==", true).orderBy("displayOrder").get();
  return snap.docs.flatMap((doc) => mapProduct(doc.id, doc.data()) ?? []);
}

export async function getHomepage(): Promise<HomepageContent> {
  "use cache";
  cacheTag("homepage");
  cacheLife("hours");

  const db = getDb();
  if (!db) return defaultHomepage;
  const snap = await db.doc("homepage/main").get();
  if (!snap.exists) return defaultHomepage;
  const parsed = homepageDocSchema.safeParse(snap.data());
  if (!parsed.success) {
    console.error("Invalid homepage document", parsed.error.flatten());
    return defaultHomepage;
  }
  return { ...defaultHomepage, ...parsed.data };
}

export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("hours");

  const db = getDb();
  if (!db) return fallbackGallery;
  const snap = await db.collection("gallery").where("isActive", "==", true).orderBy("displayOrder").get();
  return snap.docs.flatMap((doc) => {
    const item = mapGalleryItem(doc.id, doc.data());
    if (!item) return [];
    const { isActive: _a, displayOrder: _o, ...publicItem } = item;
    void _a;
    void _o;
    return publicItem;
  });
}

/** Never falls back to sample reviews: with no data, the section simply does not appear. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag("testimonials");
  cacheLife("hours");

  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("testimonials").where("isActive", "==", true).orderBy("displayOrder").get();
  return snap.docs.flatMap((doc) => mapTestimonial(doc.id, doc.data()) ?? []);
}
