import "server-only";
import { defaultSettings } from "@/config/site";
import { getDb } from "@/lib/firebase/admin";
import { settingsDocSchema } from "@/lib/validations/content";
import type { SiteSettings } from "@/types";

/** Fresh (uncached) read for the settings form. */
export async function readSettings(): Promise<SiteSettings> {
  const db = getDb();
  if (!db) return defaultSettings;
  const snap = await db.doc("settings/business").get();
  if (!snap.exists) return defaultSettings;
  const parsed = settingsDocSchema.safeParse(snap.data());
  return parsed.success ? { ...defaultSettings, ...parsed.data } : defaultSettings;
}
