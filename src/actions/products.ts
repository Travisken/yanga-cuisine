"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { availabilitySchema } from "@/lib/validations/content";
import { productInputSchema, slugify, type ProductInput } from "@/lib/validations/product";
import { writeAuditLog } from "@/services/audit";

export type ProductResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const NOT_CONNECTED: ProductResult = { ok: false, error: "The server is not connected to Firebase." };

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const db = getDb();
  if (!db) return base;
  let candidate = base || "product";
  for (let i = 2; i < 50; i++) {
    const hit = await db.collection("products").where("slug", "==", candidate).limit(1).get();
    if (hit.empty || hit.docs[0].id === excludeId) return candidate;
    candidate = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

function toDoc(input: ProductInput, slug: string) {
  return {
    name: input.name,
    slug,
    shortDescription: input.shortDescription,
    description: input.description,
    price: input.price,
    priceFrom: input.priceFrom,
    categoryId: input.categoryId,
    imageUrl: input.imageUrl,
    imageAlt: input.imageAlt,
    variations: input.variations.map((v) => ({ ...v })),
    availability: input.availability,
    isBestSeller: input.isBestSeller,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
    // Saving in the admin means the owner has reviewed the details.
    unverified: false,
  };
}

/** Creates (id = null) or updates a product. Validation and permission checks run here, not in the browser. */
export async function saveProduct(id: string | null, raw: unknown): Promise<ProductResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;

  const parsed = productInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const input = parsed.data;

  const category = await db.collection("categories").doc(input.categoryId).get();
  if (!category.exists) return { ok: false, error: "That category no longer exists.", fieldErrors: { categoryId: "Choose a category" } };

  try {
    const slug = await uniqueSlug(input.slug || slugify(input.name), id ?? undefined);

    if (id === null) {
      const ref = db.collection("products").doc();
      await ref.set({ ...toDoc(input, slug), createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      await writeAuditLog({ actorId: admin.uid, action: "product.created", target: `products/${ref.id}`, details: { name: input.name } });
      updateTag("products");
      return { ok: true, id: ref.id };
    }

    const ref = db.collection("products").doc(id);
    const before = await ref.get();
    if (!before.exists) return { ok: false, error: "This product no longer exists." };
    await ref.update({ ...toDoc(input, slug), updatedAt: FieldValue.serverTimestamp() });
    const wasAvailability = before.get("availability");
    await writeAuditLog({ actorId: admin.uid, action: "product.updated", target: `products/${id}`, details: { name: input.name } });
    if (wasAvailability !== input.availability) {
      await writeAuditLog({
        actorId: admin.uid,
        action: "product.availability_changed",
        target: `products/${id}`,
        details: { name: input.name, from: String(wasAvailability), to: input.availability },
      });
    }
    updateTag("products");
    return { ok: true, id };
  } catch (err) {
    console.error("saveProduct failed", err);
    return { ok: false, error: "We could not save this product. Please try again." };
  }
}

export async function setProductAvailability(id: string, availability: unknown): Promise<ProductResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;
  const value = availabilitySchema.safeParse(availability);
  if (!value.success || typeof id !== "string" || !id) return { ok: false, error: "Invalid request." };

  try {
    const ref = db.collection("products").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return { ok: false, error: "This product no longer exists." };
    await ref.update({ availability: value.data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({
      actorId: admin.uid,
      action: "product.availability_changed",
      target: `products/${id}`,
      details: { name: String(snap.get("name")), from: String(snap.get("availability")), to: value.data },
    });
    updateTag("products");
    return { ok: true, id };
  } catch (err) {
    console.error("setProductAvailability failed", err);
    return { ok: false, error: "We could not update availability. Please try again." };
  }
}

export async function duplicateProduct(id: string): Promise<ProductResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;
  try {
    const snap = await db.collection("products").doc(id).get();
    if (!snap.exists) return { ok: false, error: "This product no longer exists." };
    const data = snap.data() ?? {};
    const name = `${String(data.name)} (copy)`;
    const ref = db.collection("products").doc();
    await ref.set({
      ...data,
      name,
      slug: await uniqueSlug(slugify(name)),
      isActive: false,
      isBestSeller: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await writeAuditLog({ actorId: admin.uid, action: "product.created", target: `products/${ref.id}`, details: { name, duplicatedFrom: id } });
    updateTag("products");
    return { ok: true, id: ref.id };
  } catch (err) {
    console.error("duplicateProduct failed", err);
    return { ok: false, error: "We could not duplicate this product." };
  }
}

export async function deleteProduct(id: string): Promise<ProductResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;
  try {
    const ref = db.collection("products").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return { ok: true, id };
    await ref.delete();
    await writeAuditLog({ actorId: admin.uid, action: "product.deleted", target: `products/${id}`, details: { name: String(snap.get("name")) } });
    updateTag("products");
    return { ok: true, id };
  } catch (err) {
    console.error("deleteProduct failed", err);
    return { ok: false, error: "We could not delete this product." };
  }
}
