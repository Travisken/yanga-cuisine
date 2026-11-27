import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase/admin";

export interface AuditEntry {
  actorId: string;
  action: string;
  target?: string;
  details?: Record<string, string | number | boolean>;
}

/** Written only from server code. Failures are logged, never thrown, so they cannot block the action itself. */
export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await db.collection("auditLogs").add({
      actorId: entry.actorId,
      action: entry.action,
      target: entry.target ?? "",
      details: entry.details ?? {},
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("Audit log write failed", err);
  }
}
