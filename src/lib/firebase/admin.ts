import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

interface AdminEnv {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

function readEnv(): AdminEnv | null {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) return null;
  return { projectId, clientEmail, privateKey };
}

export function isFirebaseConfigured(): boolean {
  return readEnv() !== null;
}

function getApp() {
  const env = readEnv();
  if (!env) return null;
  return getApps()[0] ?? initializeApp({ credential: cert(env) });
}

/** Returns null when Firebase credentials are not set, so callers can fall back to seed data. */
export function getDb(): Firestore | null {
  const app = getApp();
  return app ? getFirestore(app) : null;
}

export function getAdminAuth(): Auth | null {
  const app = getApp();
  return app ? getAuth(app) : null;
}
