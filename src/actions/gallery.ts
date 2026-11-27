"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { galleryInputSchema } from "@/lib/validations/gallery";
import { writeAuditLog } from "@/services/audit";

export type GalleryResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveGalleryItem(id: string | null, raw: unknown): Promise<GalleryResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = galleryInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const v = parsed.data;
  const data = {
    type: v.type,
    url: v.url,
    // Cloudinary serves a still frame when a video URL ends in .jpg
    posterUrl: v.type === "video" ? v.url.replace(/\.[a-z0-9]+$/i, ".jpg") : "",
    alt: v.alt,
    caption: v.caption,
    shape: v.shape,
    displayOrder: v.displayOrder,
    isActive: v.isActive,
  };

  try {
    if (id === null) {
      const ref = db.collection("gallery").doc();
      await ref.set({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      await writeAuditLog({ actorId: admin.uid, action: "gallery.created", target: `gallery/${ref.id}`, details: { type: v.type } });
      updateTag("gallery");
      return { ok: true, id: ref.id };
    }
    const ref = db.collection("gallery").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This item no longer exists." };
    await ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: "gallery.updated", target: `gallery/${id}`, details: { type: v.type } });
    updateTag("gallery");
    return { ok: true, id };
  } catch (err) {
    console.error("saveGalleryItem failed", err);
    return { ok: false, error: "We could not save this item. Please try again." };
  }
}

export async function deleteGalleryItem(id: string): Promise<GalleryResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };
  try {
    const ref = db.collection("gallery").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return { ok: true, id };
    await ref.delete();
    await writeAuditLog({ actorId: admin.uid, action: "gallery.deleted", target: `gallery/${id}`, details: { type: String(snap.get("type")) } });
    updateTag("gallery");
    return { ok: true, id };
  } catch (err) {
    console.error("deleteGalleryItem failed", err);
    return { ok: false, error: "We could not delete this item." };
  }
}
