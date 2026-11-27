import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase/admin";

export interface AuditRow {
  id: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  createdAt: string | null;
}

/** Most recent 300 entries, with administrator names resolved from their IDs. */
export async function listAuditLogs(): Promise<AuditRow[]> {
  const db = getDb();
  if (!db) return [];
  const [logs, admins] = await Promise.all([
    db.collection("auditLogs").orderBy("createdAt", "desc").limit(300).get(),
    db.collection("admins").get(),
  ]);
  const names = new Map(admins.docs.map((d) => [d.id, String(d.get("displayName") || d.get("email") || d.id)]));

  return logs.docs.map((doc) => {
    const d = doc.data();
    const details = d.details && typeof d.details === "object" ? (d.details as Record<string, unknown>) : {};
    const actorId = typeof d.actorId === "string" ? d.actorId : "";
    return {
      id: doc.id,
      actor: names.get(actorId) ?? (actorId ? `Removed user (${actorId.slice(0, 6)}…)` : "Unknown"),
      action: typeof d.action === "string" ? d.action : "unknown",
      target: typeof d.target === "string" ? d.target : "",
      details: Object.entries(details).map(([k, v]) => `${k}: ${String(v)}`).join(" · "),
      createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : null,
    };
  });
}
