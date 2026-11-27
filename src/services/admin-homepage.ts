import "server-only";
import { defaultHomepage } from "@/config/homepage";
import { getDb } from "@/lib/firebase/admin";
import { homepageDocSchema } from "@/lib/validations/homepage";
import type { HomepageContent } from "@/types";

export async function readHomepage(): Promise<HomepageContent> {
  const db = getDb();
  if (!db) return defaultHomepage;
  const snap = await db.doc("homepage/main").get();
  if (!snap.exists) return defaultHomepage;
  const parsed = homepageDocSchema.safeParse(snap.data());
  return parsed.success ? { ...defaultHomepage, ...parsed.data } : defaultHomepage;
}
