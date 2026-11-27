import "server-only";
import { getDb } from "@/lib/firebase/admin";
import { ROLES, type Role } from "@/lib/permissions";

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  isActive: boolean;
}

export async function listAdmins(): Promise<AdminRecord[]> {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection("admins").get();
  return snap.docs
    .map((doc) => {
      const d = doc.data();
      const role = ROLES.find((r) => r === d.role);
      if (!role) return null;
      const email = typeof d.email === "string" ? d.email : "";
      return {
        uid: doc.id,
        email,
        displayName: typeof d.displayName === "string" && d.displayName ? d.displayName : email,
        role,
        isActive: d.isActive === true,
      };
    })
    .filter((a): a is AdminRecord => a !== null)
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
}
