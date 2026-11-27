"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { homepageInputSchema } from "@/lib/validations/homepage";
import { writeAuditLog } from "@/services/audit";

export type HomepageResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveHomepage(raw: unknown): Promise<HomepageResult> {
  const admin = await requireAdmin("content.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = homepageInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }

  try {
    await db.doc("homepage/main").set({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    await writeAuditLog({
      actorId: admin.uid,
      action: "homepage.updated",
      target: "homepage/main",
      details: { promoActive: parsed.data.promoActive },
    });
    updateTag("homepage");
    return { ok: true };
  } catch (err) {
    console.error("saveHomepage failed", err);
    return { ok: false, error: "We could not save the homepage. Please try again." };
  }
}
