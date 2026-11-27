# Firebase setup

## 1. Create the project
1. Go to the Firebase console and create a project.
2. Build > Firestore Database > Create database (production mode). Choose a region close to Nigeria if offered (for example `europe-west`), because it cannot be changed later.
3. Build > Authentication > Get started > enable **Email/Password** (used by the admin dashboard in Phase 4).

## 2. Get credentials
- **Web app config** (Project settings > General > Your apps > Web): copy into the `NEXT_PUBLIC_FIREBASE_*` values.
- **Service account** (Project settings > Service accounts > Generate new private key): copy `project_id`, `client_email` and `private_key` into `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`. Keep the private key in quotes with `\n` for line breaks. Never commit this file or expose it to the browser.

## 3. Deploy rules and indexes
```bash
npm i -g firebase-tools
firebase login
firebase use --add          # pick your project
firebase deploy --only firestore:rules,firestore:indexes
```

## 4. Seed the menu
```bash
npm run seed
```
This writes the provisional settings, categories and products. Prices come from the Instagram rice menu and an unverified listing, so confirm them with the owner. Re-running overwrites seeded documents.

## How the site uses Firestore
- With **no** `FIREBASE_ADMIN_*` values, the site shows the built-in seed data (good for local development) and enquiry saving is off.
- With them set, Firestore is the only source of content. Pages are cached and tagged `settings`, `categories` and `products`; admin updates will refresh them (Phase 4).
- All writes happen on the server. Order enquiries read the product's name and price from Firestore, never from the browser. Security rules deny every client write.
- Collections: `products`, `categories`, `settings/business`, `orders`, `messages`, with `admins`, `auditLogs`, `media`, `homepage`, `gallery`, `testimonials` reserved for Phase 4.
