import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebase/admin";

export interface RecentEnquiry {
  id: string;
  summary: string;
  status: string;
  createdAt: Date | null;
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  soldOutProducts: number;
  newEnquiries: number;
  pendingEnquiries: number;
  recent: RecentEnquiry[];
}

/** Returns null when Firebase is not configured. Not cached: admins need current numbers. */
export async function getDashboardStats(): Promise<DashboardStats | null> {
  const db = getDb();
  if (!db) return null;

  const count = async (q: FirebaseFirestore.Query) => (await q.count().get()).data().count;
  const products = db.collection("products");
  const orders = db.collection("orders");

  const [totalProducts, activeProducts, soldOutProducts, newEnquiries, pendingEnquiries, recentSnap] = await Promise.all([
    count(products),
    count(products.where("isActive", "==", true)),
    count(products.where("availability", "==", "sold_out")),
    count(orders.where("status", "==", "new")),
    count(orders.where("status", "in", ["new", "contacted"])),
    orders.orderBy("createdAt", "desc").limit(5).get(),
  ]);

  const recent = recentSnap.docs.map((doc) => {
    const d = doc.data();
    const items: { name?: string; quantity?: number }[] = Array.isArray(d.items) ? d.items : [];
    return {
      id: doc.id,
      summary: items.map((i) => `${i.name ?? "Item"} × ${i.quantity ?? 1}`).join(", ") || "Enquiry",
      status: typeof d.status === "string" ? d.status : "new",
      createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
    };
  });

  return { totalProducts, activeProducts, soldOutProducts, newEnquiries, pendingEnquiries, recent };
}
