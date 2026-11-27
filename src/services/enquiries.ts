import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase/admin";
import { productDocSchema } from "@/lib/validations/content";
import { isOrderable } from "@/lib/product";
import type { ContactInput } from "@/lib/validations/contact";
import type { OrderEnquiryInput } from "@/lib/validations/content";

export type SaveResult = { ok: true; id: string } | { ok: false; reason: "not_configured" | "unavailable" | "not_found" };

/**
 * Saves an order enquiry. Name and price are read from the product document
 * on the server, never taken from the client, and stored as a snapshot so later
 * menu edits do not change the record.
 */
export async function saveOrderEnquiry(input: OrderEnquiryInput): Promise<SaveResult> {
  const db = getDb();
  if (!db) return { ok: false, reason: "not_configured" };

  const snap = await db.collection("products").doc(input.productId).get();
  if (!snap.exists) return { ok: false, reason: "not_found" };
  const parsed = productDocSchema.safeParse(snap.data());
  if (!parsed.success || !parsed.data.isActive) return { ok: false, reason: "not_found" };

  const p = parsed.data;
  if (!isOrderable(p.availability)) return { ok: false, reason: "unavailable" };

  let unitPrice = p.price;
  let label = p.name;
  if (p.variations?.length) {
    const v = p.variations.find((x) => x.name === input.variation);
    if (!v) return { ok: false, reason: "not_found" };
    if (!isOrderable(v.availability)) return { ok: false, reason: "unavailable" };
    unitPrice = v.price;
    label = `${p.name} (${v.name})`;
  }
  if (unitPrice === null) return { ok: false, reason: "unavailable" };

  const ref = await db.collection("orders").add({
    items: [{ productId: snap.id, name: label, unitPrice, quantity: input.quantity }],
    notes: input.notes ?? "",
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    status: "new",
    internalNotes: "",
    source: "website",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return { ok: true, id: ref.id };
}

export async function saveContactMessage(input: ContactInput): Promise<SaveResult> {
  const db = getDb();
  if (!db) return { ok: false, reason: "not_configured" };
  const ref = await db.collection("messages").add({
    ...input,
    status: "new",
    createdAt: FieldValue.serverTimestamp(),
  });
  return { ok: true, id: ref.id };
}
