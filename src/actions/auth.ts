"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminAuth } from "@/lib/firebase/admin";
import { rateLimit } from "@/lib/rate-limit";
import { loadAdminRecord, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, getCurrentAdmin } from "@/lib/auth/session";
import { writeAuditLog } from "@/services/audit";

export type SessionResult = { ok: true } | { ok: false; error: string };

const DENIED = "Sign-in failed. Check your details, or ask a super admin for access.";

export async function createSession(idToken: unknown): Promise<SessionResult> {
  const token = z.string().min(20).max(4096).safeParse(idToken);
  if (!token.success) return { ok: false, error: DENIED };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`login:${ip}`, 10, 10 * 60_000)) {
    return { ok: false, error: "Too many attempts. Wait a few minutes and try again." };
  }

  const auth = getAdminAuth();
  if (!auth) return { ok: false, error: "Sign-in is not configured on this server yet." };

  try {
    const decoded = await auth.verifyIdToken(token.data, true);
    // Only accept a fresh sign-in, so an old stolen token cannot start a session.
    if (Date.now() / 1000 - decoded.auth_time > 5 * 60) return { ok: false, error: DENIED };

    const admin = await loadAdminRecord(decoded.uid, decoded.email ?? "");
    if (!admin) return { ok: false, error: DENIED };

    const cookie = await auth.createSessionCookie(token.data, { expiresIn: SESSION_MAX_AGE_SECONDS * 1000 });
    (await cookies()).set(SESSION_COOKIE, cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    await writeAuditLog({ actorId: admin.uid, action: "admin.signed_in", target: `admins/${admin.uid}` });
    return { ok: true };
  } catch {
    return { ok: false, error: DENIED };
  }
}

export async function signOut(): Promise<void> {
  const admin = await getCurrentAdmin();
  (await cookies()).delete(SESSION_COOKIE);
  if (admin) await writeAuditLog({ actorId: admin.uid, action: "admin.signed_out", target: `admins/${admin.uid}` });
  redirect("/admin/login");
}
