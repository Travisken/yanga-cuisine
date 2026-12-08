import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { getAdminAuth, getDb } from "@/lib/firebase/admin";
import { can, ROLES, type Permission, type Role } from "@/lib/permissions";

export const SESSION_COOKIE = "__session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}

const adminDocSchema = z.object({
  role: z.enum(ROLES),
  isActive: z.boolean(),
  displayName: z.string().nullish(),
  email: z.string().nullish(),
});

/**
 * Reads the admin record that matches a verified Firebase user.
 * Role and active status come from Firestore (the source of truth), not from the browser.
 */
export async function loadAdminRecord(uid: string, fallbackEmail = ""): Promise<AdminUser | null> {
  const db = getDb();
  if (!db) return null;
  const snap = await db.doc(`admins/${uid}`).get();
  if (!snap.exists) return null;
  const parsed = adminDocSchema.safeParse(snap.data());
  if (!parsed.success || !parsed.data.isActive) return null;
  const email = parsed.data.email ?? fallbackEmail;
  return { uid, email, displayName: parsed.data.displayName || email, role: parsed.data.role };
}


export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const auth = getAdminAuth();
  if (!auth) return null;

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    // Firebase's verification uses Date.now() internally.
    // Run it only when an actual request is being processed.
    await connection();

    const decoded = await auth.verifySessionCookie(token, true);

    return await loadAdminRecord(decoded.uid, decoded.email ?? "");
  } catch {
    return null;
  }
});


/** Call at the top of every admin page and action. Redirects when signed out or not permitted. */
export async function requireAdmin(permission: Permission = "dashboard.view"): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (!can(admin.role, permission)) redirect("/admin?denied=1");
  return admin;
}
