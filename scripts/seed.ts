/**
 * Seeds Firestore with the provisional menu. Run once after creating the project:
 *   npm run seed
 * Safe to re-run: documents are overwritten by id, so admin edits to seeded items will be lost.
 */
import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { defaultSettings } from "../src/config/site";
import { categories, products } from "../src/data/seed";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
if (!projectId || !clientEmail || !privateKey) {
  console.error("Missing FIREBASE_ADMIN_* variables in .env.local");
  process.exit(1);
}

const db = getFirestore(initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) }));

async function main() {
  const batch = db.batch();
  const now = FieldValue.serverTimestamp();

  batch.set(db.doc("settings/business"), { ...defaultSettings, updatedAt: now });
  for (const { id, ...c } of categories) batch.set(db.collection("categories").doc(id), { ...c, createdAt: now, updatedAt: now });
  for (const { id, ...p } of products) {
    const data = Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined));
    batch.set(db.collection("products").doc(id), { ...data, createdAt: now, updatedAt: now });
  }

  await batch.commit();
  console.log(`Seeded settings, ${categories.length} categories and ${products.length} products.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
