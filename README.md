# Yanga Cuisine

Website and admin dashboard for Yanga Cuisine, Yenagoa, Bayelsa State.
Next.js 16 (App Router) · React · TypeScript (strict) · Tailwind CSS 4 · Firebase (Auth + Firestore) · Cloudinary · Motion.

## Quick start
```bash
npm install
cp .env.example .env.local     # fill in values (see docs/FIREBASE_SETUP.md)
npm run dev                    # http://localhost:3000
```
With **no** Firebase values the public site runs on built-in provisional seed data, so you can browse it immediately. The admin needs Firebase.

## Setup order
1. `docs/FIREBASE_SETUP.md`: create the project, add credentials, deploy rules and indexes, `npm run seed`.
2. `docs/ADMIN_SETUP.md`: `npm run create-admin -- owner@example.com "Owner Name"`, then sign in at `/admin/login`.
3. Cloudinary: create an account and add the three `CLOUDINARY_*` / `NEXT_PUBLIC_CLOUDINARY_*` values so image and video uploads work.
4. In **Admin → Business settings**, set the WhatsApp number (international format, for example `+2348012345678`). Until then, order buttons are disabled.
5. `docs/LAUNCH_CHECKLIST.md`: what must be supplied or confirmed before going live, and how to deploy.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Development, production build, production server |
| `npm run lint` | ESLint |
| `npm run seed` | Writes the provisional menu, categories and settings to Firestore |
| `npm run create-admin -- email "Name"` | Creates or promotes a SUPER_ADMIN and prints a password-setup link |

## What is built
**Public site:** homepage (hero, introduction, best sellers, category tiles, gallery preview, optional promotion, reviews, ordering call-to-action), menu (search, category chips, availability filter, product details with options, quantity and notes), gallery with lightbox and video, About, Contact with validated form, WhatsApp ordering, sitemap, robots.txt, Open Graph and structured data.

**Admin (`/admin`):** overview with live counts · products (options, availability, best seller, image upload) · categories · homepage editor · gallery · testimonials · orders and enquiries with status and internal notes · business settings · administrators and roles · audit log.

## How it works
- **Content** lives in Firestore and is cached on the server with tags (`settings`, `categories`, `products`, `homepage`, `gallery`, `testimonials`). Saving in the admin refreshes the matching public pages.
- **All writes are server-side.** Server actions re-check the signed-in administrator's role and re-validate every input with Zod. Firestore rules deny every client write.
- **Sessions:** Firebase sign-in in the browser, then the server issues an HTTP-only session cookie (5 days). The role is read from Firestore on every request. `src/proxy.ts` only redirects signed-out visitors; it is not the security check.
- **Roles:** SUPER_ADMIN (everything), ADMIN (content, orders, settings), EDITOR (content), ORDER_MANAGER (orders). See `src/lib/permissions.ts`.
- **Ordering:** the customer's request opens WhatsApp with a prefilled message, and a record is saved as an *enquiry*. Prices and names are read from the database on the server, never from the browser. An enquiry is not an accepted or paid order.
- **Uploads:** the browser uploads directly to Cloudinary using a short-lived signature from `/api/admin/upload-signature`; the API secret never leaves the server.

## Project layout
```
src/app/(public)/    public pages        src/app/admin/    admin (login + (panel))
src/components/      home, menu, products, gallery, contact, admin, layout, seo
src/actions/         server actions (every one checks permissions)
src/services/        Firestore reads and writes
src/lib/             firebase, auth/session, permissions, validations, helpers
src/config/          default settings and homepage, admin navigation
src/data/            provisional seed data
firestore.rules · firestore.indexes.json · scripts/ · docs/
```

## Known limits
- **No online payments** (WhatsApp ordering only, as specified).
- **No media library screen.** Every upload field has its own uploader; uploads are not catalogued for reuse.
- **No email sending.** New administrators receive a password-setup link that the super admin shares privately.
- **Customer details on enquiries** (name, phone, address) are not collected from customers; staff add them after speaking to them.
- **Rate limiting is in memory** (per server instance). Add a shared limiter such as Upstash before heavy traffic.
- **Deleting** a product, gallery item or review does not delete the file from Cloudinary.
- **Logo** is a provisional trace of the Instagram wordmark; replace `public/brand/logo.svg` with the original.
- Colours were sampled by eye from screenshots; see `BRAND_GUIDELINES.md`.


## Themes, banners and performance

- **Dark / light mode**: colours are tokens in `src/app/globals.css` (`:root` = dark, `[data-theme="light"]` = light). The toggle (`components/theme`) is on the website and the admin and remembers the choice. Use `data-theme="dark"` on any element that must stay dark in both modes.
- **Banners & events**: managed at `/admin/announcements`. They show in a slim top bar and in "What's on" on the homepage, can be scheduled, and hide automatically after an event.
- **Slow networks**: fonts are self-hosted (`src/app/fonts`), hero animation is plain CSS, videos only load when near the screen and are skipped on Data Saver / 2G, the map loads on tap, the dish dialog and gallery viewer load on first use, and `public/sw.js` caches visited pages and shows `/offline` when there is no signal.
