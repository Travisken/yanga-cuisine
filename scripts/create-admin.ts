/**
 * Creates (or promotes) the first SUPER_ADMIN.
 *   npm run create-admin -- owner@example.com "Owner Name"
 * Prints a link the person opens to set their password.
 */
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { randomBytes } from "node:crypto";

const [email, displayName = ""] = process.argv.slice(2);
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!email || !projectId || !clientEmail || !privateKey) {
  console.error('Usage: npm run create-admin -- email@example.com "Display Name"  (needs FIREBASE_ADMIN_* in .env.local)');
  process.exit(1);
}

const app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const auth = getAuth(app);
const db = getFirestore(app);

async function main() {
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch {
    user = await auth.createUser({ email, displayName: displayName || undefined, password: randomBytes(24).toString("base64url") });
  }

  await db.doc(`admins/${user.uid}`).set(
    { uid: user.uid, email, displayName: displayName || user.displayName || email, role: "SUPER_ADMIN", isActive: true, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  await auth.setCustomUserClaims(user.uid, { role: "SUPER_ADMIN" });

  const link = await auth.generatePasswordResetLink(email);
  console.log(`SUPER_ADMIN ready: ${email}\nOpen this link to set a password:\n${link}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
