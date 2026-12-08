
import {
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import {
  FieldValue,
  getFirestore,
} from "firebase-admin/firestore";
import { randomBytes } from "node:crypto";

const [rawEmail, displayName = ""] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!email || !projectId || !clientEmail || !privateKey) {
  console.error(
    'Usage: npm run create-admin -- email@example.com "Display Name"'
  );
  process.exit(1);
}

const app = getApps()[0] ?? initializeApp({
  credential: cert({ projectId, clientEmail, privateKey }),
});

const auth = getAuth(app);
const db = getFirestore(app);

async function main() {
  let user;
  let createdUser = false;

  try {
    user = await auth.getUserByEmail(email);
  } catch (error) {
    if ((error as { code?: string }).code !== "auth/user-not-found") {
      throw error;
    }

    user = await auth.createUser({
      email,
      displayName: displayName || undefined,
      password: randomBytes(32).toString("base64url"),
      emailVerified: false,
      disabled: false,
    });

    createdUser = true;
  }

  const adminRef = db.collection("admins").doc(user.uid);
  const existingAdmin = await adminRef.get();

  if (existingAdmin.exists && !createdUser) {
    throw new Error(
      "This user is already registered as an administrator. Aborting."
    );
  }

  const previousClaims = user.customClaims ?? {};

  try {
    await adminRef.set(
      {
        uid: user.uid,
        email,
        displayName: displayName || user.displayName || email,
        role: "SUPER_ADMIN",
        isActive: true,
        invitedBy: "bootstrap",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await auth.setCustomUserClaims(user.uid, {
      ...previousClaims,
      role: "SUPER_ADMIN",
    });

    const link = await auth.generatePasswordResetLink(email);

    console.log("\nSUPER_ADMIN created successfully.");
    console.log("Email:", email);
    console.log("UID:", user.uid);
    console.log("\nPassword setup link:\n", link);
    console.log("\nKeep this link private and use it promptly.");
  } catch (error) {
    await adminRef.delete().catch(() => {});

    if (createdUser) {
      await auth.deleteUser(user.uid).catch(() => {});
    } else {
      await auth.setCustomUserClaims(user.uid, previousClaims).catch(() => {});
    }

    throw error;
  }
}

main().catch((error) => {
  console.error("\nAdmin setup failed:", error);
  process.exitCode = 1;
});
