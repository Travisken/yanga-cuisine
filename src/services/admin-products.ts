import "server-only";
import { getDb } from "@/lib/firebase/admin";
import type { Category, Product } from "@/types";
import { mapCategory, mapGalleryItem, mapProduct, mapTestimonial } from "./mappers";

/** Admin reads include inactive items and are never cached. */
export async function listAllProducts(): Promise<Product[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("products").orderBy("displayOrder").get();
  return snap.docs.flatMap((d) => mapProduct(d.id, d.data()) ?? []);
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = getDb();
  if (!db) return null;
  const snap = await db.collection("products").doc(id).get();
  return snap.exists ? mapProduct(snap.id, snap.data()) : null;
}

export async function listAllCategories(): Promise<Category[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("categories").orderBy("displayOrder").get();
  return snap.docs.flatMap((d) => mapCategory(d.id, d.data()) ?? []);
}

export async function listAllGallery() {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("gallery").orderBy("displayOrder").get();
  return snap.docs.flatMap((d) => mapGalleryItem(d.id, d.data()) ?? []);
}

export async function listAllTestimonials() {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("testimonials").orderBy("displayOrder").get();
  return snap.docs.flatMap((d) => mapTestimonial(d.id, d.data()) ?? []);
}
