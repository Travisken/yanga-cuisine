"use server";

import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/firebase/admin";
import { messageStatusSchema, orderUpdateSchema } from "@/lib/validations/orders";
import { writeAuditLog } from "@/services/audit";

export type EnquiryActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const NOT_CONNECTED: EnquiryActionResult = { ok: false, error: "The server is not connected to Firebase." };

export async function updateOrder(id: string, raw: unknown): Promise<EnquiryActionResult> {
  const admin = await requireAdmin("orders.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;
  if (typeof id !== "string" || !id) return { ok: false, error: "Invalid request." };

  const parsed = orderUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }

  try {
    const ref = db.collection("orders").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return { ok: false, error: "This enquiry no longer exists." };
    await ref.update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp() });

    const from = String(snap.get("status"));
    await writeAuditLog({
      actorId: admin.uid,
      action: from !== parsed.data.status ? "enquiry.status_updated" : "enquiry.updated",
      target: `orders/${id}`,
      details: { from, to: parsed.data.status },
    });
    return { ok: true };
  } catch (err) {
    console.error("updateOrder failed", err);
    return { ok: false, error: "We could not save your changes. Please try again." };
  }
}

export async function setMessageStatus(id: string, status: unknown): Promise<EnquiryActionResult> {
  const admin = await requireAdmin("orders.manage");
  const db = getDb();
  if (!db) return NOT_CONNECTED;
  const value = messageStatusSchema.safeParse(status);
  if (!value.success || typeof id !== "string" || !id) return { ok: false, error: "Invalid request." };

  try {
    const ref = db.collection("messages").doc(id);
    if (!(await ref.get()).exists) return { ok: false, error: "This message no longer exists." };
    await ref.update({ status: value.data, updatedAt: FieldValue.serverTimestamp() });
    await writeAuditLog({ actorId: admin.uid, action: "message.status_updated", target: `messages/${id}`, details: { to: value.data } });
    return { ok: true };
  } catch (err) {
    console.error("setMessageStatus failed", err);
    return { ok: false, error: "We could not update this message." };
  }
}
