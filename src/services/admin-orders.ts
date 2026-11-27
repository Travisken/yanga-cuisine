import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase/admin";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/validations/orders";

export interface AdminOrder {
  id: string;
  items: { name: string; unitPrice: number | null; quantity: number }[];
  notes: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  status: OrderStatus;
  internalNotes: string;
  createdAt: string | null;
}

export interface AdminMessage {
  id: string;
  name: string;
  contact: string;
  subject: string;
  message: string;
  status: "new" | "handled";
  createdAt: string | null;
}

const toIso = (v: unknown): string | null => (v instanceof Timestamp ? v.toDate().toISOString() : null);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Most recent 300 order enquiries. Dates are serialised so they can cross to client components. */
export async function listOrders(): Promise<AdminOrder[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("orders").orderBy("createdAt", "desc").limit(300).get();
  return snap.docs.map((doc) => {
    const d = doc.data();
    const rawItems: unknown[] = Array.isArray(d.items) ? d.items : [];
    const status = ORDER_STATUSES.find((s) => s === d.status) ?? "new";
    return {
      id: doc.id,
      items: rawItems.map((i) => {
        const item = (i ?? {}) as Record<string, unknown>;
        return {
          name: str(item.name) || "Item",
          unitPrice: typeof item.unitPrice === "number" ? item.unitPrice : null,
          quantity: typeof item.quantity === "number" ? item.quantity : 1,
        };
      }),
      notes: str(d.notes),
      customerName: str(d.customerName),
      customerPhone: str(d.customerPhone),
      deliveryAddress: str(d.deliveryAddress),
      status,
      internalNotes: str(d.internalNotes),
      createdAt: toIso(d.createdAt),
    };
  });
}

export async function listMessages(): Promise<AdminMessage[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("messages").orderBy("createdAt", "desc").limit(300).get();
  return snap.docs.map((doc) => {
    const d = doc.data();
    return {
      id: doc.id,
      name: str(d.name),
      contact: str(d.contact),
      subject: str(d.subject),
      message: str(d.message),
      status: d.status === "handled" ? "handled" : "new",
      createdAt: toIso(d.createdAt),
    };
  });
}
