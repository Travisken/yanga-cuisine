"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { categoryInputSchema } from "@/lib/validations/category";
import { slugify } from "@/lib/validations/product";
import { writeAuditLog } from "@/services/audit";

export type CategoryResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const db = getDb();
  if (!db) return base;
  let candidate = base || "category";
  for (let i = 2; i < 50; i++) {
    const hit = await db.collection("categories").where("slug", "==", candidate).limit(1).get();
    if (hit.empty || hit.docs[0].id === excludeId) return candidate;
    candidate = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveCategory(id: string | null, raw: unknown): Promise<CategoryResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = categoryInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const input = parsed.data;

  try {
    const slug = await uniqueSlug(input.slug || slugify(input.name), id ?? undefined);
    const data = {
      name: input.name,
      slug,
      description: input.description,
      imageUrl: input.imageUrl,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
    };

    if (id === null) {
      const ref = db.collection("categories").doc();
      await ref.set({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      await writeAuditLog({ actorId: admin.uid, action: "category.created", target: `categories/${ref.id}`, details: { name: input.name } });
      updateTag("categories");
      return { ok: true, id: ref.id };
    }

    const ref = db.collection("categories").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This category no longer exists." };
    await ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: "category.updated", target: `categories/${id}`, details: { name: input.name } });
    updateTag("categories");
    return { ok: true, id };
  } catch (err) {
    console.error("saveCategory failed", err);
    return { ok: false, error: "We could not save this category. Please try again." };
  }
}

export async function deleteCategory(id: string): Promise<CategoryResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  try {
    const inUse = (await db.collection("products").where("categoryId", "==", id).count().get()).data().count;
    if (inUse > 0) {
      return {
        ok: false,
        error: `This category still has ${inUse} product${inUse === 1 ? "" : "s"}. Move or delete them first, or hide the category instead.`,
      };
    }
    const ref = db.collection("categories").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return { ok: true, id };
    await ref.delete();
    await writeAuditLog({ actorId: admin.uid, action: "category.deleted", target: `categories/${id}`, details: { name: String(snap.get("name")) } });
    updateTag("categories");
    return { ok: true, id };
  } catch (err) {
    console.error("deleteCategory failed", err);
    return { ok: false, error: "We could not delete this category." };
  }
}
