"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { testimonialInputSchema } from "@/lib/validations/testimonials";
import { writeAuditLog } from "@/services/audit";

export type TestimonialResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveTestimonial(id: string | null, raw: unknown): Promise<TestimonialResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = testimonialInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;

  try {
    if (id === null) {
      const ref = db.collection("testimonials").doc();
      await ref.set({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      await writeAuditLog({ actorId: admin.uid, action: "testimonial.created", target: `testimonials/${ref.id}` });
      updateTag("testimonials");
      return { ok: true, id: ref.id };
    }
    const ref = db.collection("testimonials").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This review no longer exists." };
    await ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: "testimonial.updated", target: `testimonials/${id}` });
    updateTag("testimonials");
    return { ok: true, id };
  } catch (err) {
    console.error("saveTestimonial failed", err);
    return { ok: false, error: "We could not save this review. Please try again." };
  }
}

export async function deleteTestimonial(id: string): Promise<TestimonialResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };
  try {
    const ref = db.collection("testimonials").doc(id);
    if (!(await ref.get()).exists) return { ok: true, id };
    await ref.delete();
    await writeAuditLog({ actorId: admin.uid, action: "testimonial.deleted", target: `testimonials/${id}` });
    updateTag("testimonials");
    return { ok: true, id };
  } catch (err) {
    console.error("deleteTestimonial failed", err);
    return { ok: false, error: "We could not delete this review." };
  }
}
