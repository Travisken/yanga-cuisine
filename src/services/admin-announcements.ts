import "server-only";
import { getDb } from "@/lib/firebase/admin";
import { mapAnnouncement } from "./mappers";
import type { Announcement } from "@/types";

/** Every banner, including hidden and finished ones, for the admin list. */
export async function listAllAnnouncements(): Promise<{ items: Announcement[]; now: number }> {
  const db = getDb();
  if (!db) return { items: [], now: Date.now() };
  const snap = await db.collection("announcements").orderBy("displayOrder").get();
  return { items: snap.docs.flatMap((doc) => mapAnnouncement(doc.id, doc.data()) ?? []), now: Date.now() };
}
