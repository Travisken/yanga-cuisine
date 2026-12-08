"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { localToIso } from "@/lib/announcements";
import { announcementInputSchema } from "@/lib/validations/announcements";
import { writeAuditLog } from "@/services/audit";

export type AnnouncementResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveAnnouncement(id: string | null, raw: unknown): Promise<AnnouncementResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = announcementInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const v = parsed.data;
  // The form uses Nigerian local time; the database stores ISO.
  const data = {
    ...v,
    eventAt: localToIso(v.eventAt),
    startsAt: localToIso(v.startsAt),
    endsAt: localToIso(v.endsAt),
  };

  try {
    if (id === null) {
      const ref = db.collection("announcements").doc();
      await ref.set({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      await writeAuditLog({ actorId: admin.uid, action: "announcement.created", target: `announcements/${ref.id}`, details: { type: v.type } });
      updateTag("announcements");
      return { ok: true, id: ref.id };
    }
    const ref = db.collection("announcements").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This banner no longer exists." };
    await ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: "announcement.updated", target: `announcements/${id}`, details: { type: v.type } });
    updateTag("announcements");
    return { ok: true, id };
  } catch (err) {
    console.error("saveAnnouncement failed", err);
    return { ok: false, error: "We could not save this banner. Please try again." };
  }
}

export async function setAnnouncementActive(id: string, isActive: boolean): Promise<AnnouncementResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };
  try {
    const ref = db.collection("announcements").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This banner no longer exists." };
    await ref.update({ isActive, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: isActive ? "announcement.shown" : "announcement.hidden", target: `announcements/${id}` });
    updateTag("announcements");
    return { ok: true, id };
  } catch (err) {
    console.error("setAnnouncementActive failed", err);
    return { ok: false, error: "We could not update this banner." };
  }
}

export async function deleteAnnouncement(id: string): Promise<AnnouncementResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };
  try {
    const ref = db.collection("announcements").doc(id);
    if (!(await ref.get()).exists) return { ok: true, id };
    await ref.delete();
    await writeAuditLog({ actorId: admin.uid, action: "announcement.deleted", target: `announcements/${id}` });
    updateTag("announcements");
    return { ok: true, id };
  } catch (err) {
    console.error("deleteAnnouncement failed", err);
    return { ok: false, error: "We could not delete this banner." };
  }
}
