"use server";

import { updateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { settingsInputSchema } from "@/lib/validations/settings";
import { readSettings } from "@/services/admin-settings";
import { writeAuditLog } from "@/services/audit";

export type SettingsResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function saveSettings(raw: unknown): Promise<SettingsResult> {
  const admin = await requireAdmin("settings.manage");
  const db = getDb();
  if (!db) return { ok: false, error: "The server is not connected to Firebase." };

  const parsed = settingsInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }

  try {
    const before = await readSettings();
    const next = parsed.data;
    const changed = (Object.keys(next) as (keyof typeof next)[]).filter(
      (k) => JSON.stringify(next[k]) !== JSON.stringify((before as unknown as Record<string, unknown>)[k] ?? ""),
    );

    await db.doc("settings/business").set({ ...next, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    await writeAuditLog({
      actorId: admin.uid,
      action: "settings.updated",
      target: "settings/business",
      details: { changed: changed.join(", ") || "none" },
    });
    updateTag("settings");
    return { ok: true };
  } catch (err) {
    console.error("saveSettings failed", err);
    return { ok: false, error: "We could not save the settings. Please try again." };
  }
}
