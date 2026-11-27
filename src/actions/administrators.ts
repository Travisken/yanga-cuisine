"use server";

import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminAuth, getDb } from "@/lib/firebase/admin";
import { inviteSchema, roleSchema } from "@/lib/validations/administrators";
import { writeAuditLog } from "@/services/audit";
import { randomBytes } from "node:crypto";

export type AdminActionResult =
  | { ok: true; resetLink?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const NOT_CONNECTED: AdminActionResult = { ok: false, error: "The server is not connected to Firebase." };
const LAST_SUPER = "There must always be at least one active super admin.";

/** Runs a mutation on one admin record and refuses it if it would remove the last active SUPER_ADMIN. */
async function guardedChange(
  uid: string,
  change: (current: { role: string; isActive: boolean }) => { update?: Record<string, unknown>; remove?: boolean },
): Promise<{ ok: true; before: { role: string; isActive: boolean; name: string } } | { ok: false; error: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: NOT_CONNECTED.ok ? "" : NOT_CONNECTED.error };
  const ref = db.collection("admins").doc(uid);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return { ok: false as const, error: "This administrator no longer exists." };
    const before = { role: String(snap.get("role")), isActive: snap.get("isActive") === true, name: String(snap.get("displayName") ?? snap.get("email") ?? uid) };
    const { update, remove } = change(before);

    const wasActiveSuper = before.role === "SUPER_ADMIN" && before.isActive;
    const staysActiveSuper = !remove && update !== undefined
      ? (update.role ?? before.role) === "SUPER_ADMIN" && (update.isActive ?? before.isActive) === true
      : false;

    if (wasActiveSuper && !staysActiveSuper) {
      const supers = await tx.get(db.collection("admins").where("role", "==", "SUPER_ADMIN").where("isActive", "==", true));
      if (supers.docs.filter((d) => d.id !== uid).length === 0) return { ok: false as const, error: LAST_SUPER };
    }

    if (remove) tx.delete(ref);
    else if (update) tx.update(ref, { ...update, updatedAt: FieldValue.serverTimestamp() });
    return { ok: true as const, before };
  });
}

export async function inviteAdmin(raw: unknown): Promise<AdminActionResult> {
  const actor = await requireAdmin("admins.manage");
  const auth = getAdminAuth();
  const db = getDb();
  if (!auth || !db) return NOT_CONNECTED;

  const parsed = inviteSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  const { email, displayName, role } = parsed.data;

  try {
    let user;
    try {
      user = await auth.getUserByEmail(email);
    } catch {
      user = await auth.createUser({ email, displayName, password: randomBytes(24).toString("base64url") });
    }
    const existing = await db.collection("admins").doc(user.uid).get();
    if (existing.exists) return { ok: false, error: "This person is already an administrator.", fieldErrors: { email: "Already an administrator" } };

    await db.collection("admins").doc(user.uid).set({
      uid: user.uid, email, displayName, role, isActive: true,
      invitedBy: actor.uid, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
    });
    await auth.setCustomUserClaims(user.uid, { role });
    const resetLink = await auth.generatePasswordResetLink(email);
    await writeAuditLog({ actorId: actor.uid, action: "administrator.invited", target: `admins/${user.uid}`, details: { email, role } });
    return { ok: true, resetLink };
  } catch (err) {
    console.error("inviteAdmin failed", err);
    return { ok: false, error: "We could not create this administrator. Please try again." };
  }
}

export async function changeAdminRole(uid: string, role: unknown): Promise<AdminActionResult> {
  const actor = await requireAdmin("admins.manage");
  const auth = getAdminAuth();
  if (!auth) return NOT_CONNECTED;
  const parsed = roleSchema.safeParse(role);
  if (!parsed.success || typeof uid !== "string" || !uid) return { ok: false, error: "Invalid request." };
  if (uid === actor.uid) return { ok: false, error: "You cannot change your own role." };

  try {
    const res = await guardedChange(uid, () => ({ update: { role: parsed.data } }));
    if (!res.ok) return res;
    await auth.setCustomUserClaims(uid, { role: parsed.data });
    await auth.revokeRefreshTokens(uid); // ends their sessions so the new role applies at once
    await writeAuditLog({ actorId: actor.uid, action: "administrator.role_changed", target: `admins/${uid}`, details: { from: res.before.role, to: parsed.data } });
    return { ok: true };
  } catch (err) {
    console.error("changeAdminRole failed", err);
    return { ok: false, error: "We could not change this role." };
  }
}

export async function setAdminActive(uid: string, active: boolean): Promise<AdminActionResult> {
  const actor = await requireAdmin("admins.manage");
  const auth = getAdminAuth();
  if (!auth) return NOT_CONNECTED;
  if (typeof uid !== "string" || !uid || typeof active !== "boolean") return { ok: false, error: "Invalid request." };
  if (uid === actor.uid) return { ok: false, error: "You cannot disable your own access." };

  try {
    const res = await guardedChange(uid, () => ({ update: { isActive: active } }));
    if (!res.ok) return res;
    if (!active) await auth.revokeRefreshTokens(uid);
    await writeAuditLog({ actorId: actor.uid, action: active ? "administrator.enabled" : "administrator.disabled", target: `admins/${uid}`, details: { name: res.before.name } });
    return { ok: true };
  } catch (err) {
    console.error("setAdminActive failed", err);
    return { ok: false, error: "We could not update this administrator." };
  }
}

export async function removeAdmin(uid: string): Promise<AdminActionResult> {
  const actor = await requireAdmin("admins.manage");
  const auth = getAdminAuth();
  if (!auth) return NOT_CONNECTED;
  if (typeof uid !== "string" || !uid) return { ok: false, error: "Invalid request." };
  if (uid === actor.uid) return { ok: false, error: "You cannot remove yourself." };

  try {
    const res = await guardedChange(uid, () => ({ remove: true }));
    if (!res.ok) return res;
    await auth.setCustomUserClaims(uid, {});
    await auth.revokeRefreshTokens(uid);
    await writeAuditLog({ actorId: actor.uid, action: "administrator.removed", target: `admins/${uid}`, details: { name: res.before.name } });
    return { ok: true };
  } catch (err) {
    console.error("removeAdmin failed", err);
    return { ok: false, error: "We could not remove this administrator." };
  }
}
