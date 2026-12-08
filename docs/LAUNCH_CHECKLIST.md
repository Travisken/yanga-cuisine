# Launch checklist

## A. Supplied or confirmed by the owner (nothing here is invented)
- [ ] **WhatsApp number** with country code. Orders cannot be placed until this is set (Admin → Business settings).
- [ ] **Phone number**, **Instagram link** and any other social links.
- [ ] **Address and exact map link.** The current address (Ebis Road, Biogbolo, Yenagoa) and hours come from a third-party listing and are unverified.
- [ ] **Opening hours** and **delivery information** (areas, fees, minimum order). The listing mentions Yenagoa and Amassoma only.
- [ ] **Every price and dish.** Seeded rice prices come from the Instagram slide; everything else is from a third-party listing. Open each product in Admin → Products and save it once confirmed (this clears the "unverified" notice and publishes the price in search-engine data).
- [ ] **Burger and platter sizes and prices** (currently shown as "from" prices) and **cocktail prices** (currently "Ask for price").
- [ ] **Which dishes are real best sellers** (four are placeholders).
- [ ] **Original logo file** (SVG or transparent PNG) → replace `public/brand/logo.svg`.
- [ ] **Original food photos** for products, categories, the hero and the gallery. The hero and About images are cropped from Instagram screenshots and are low resolution.
- [ ] **Real customer reviews**, with permission to show names. The reviews section stays hidden until added.
- [ ] **Brand colours and font** if an official palette exists (`src/app/globals.css`, `BRAND_GUIDELINES.md`).

## B. Accounts and configuration
- [ ] Firebase project, Firestore, Email/Password auth (docs/FIREBASE_SETUP.md).
- [ ] Rules and indexes deployed: `firebase deploy --only firestore:rules,firestore:indexes`.
- [ ] `npm run seed`, then `npm run create-admin -- ...`.
- [ ] Cloudinary account and keys.
- [ ] All environment variables set in the hosting dashboard (`.env.example` lists them). Set `NEXT_PUBLIC_SITE_URL` to the real domain with `https://`.
- [ ] Firebase console → Authentication → Settings → **Authorized domains**: add the production domain.

## C. Deploy (example: Vercel)
1. Push the project to a Git repository and import it in Vercel.
2. Add the environment variables. For `FIREBASE_ADMIN_PRIVATE_KEY`, paste the key with `\n` line breaks, inside quotes.
3. Deploy, then attach the custom domain and use HTTPS.
4. Redeploy after changing `NEXT_PUBLIC_*` values (they are built in).

## D. Before announcing
- [ ] Sign in at `/admin/login` as the super admin. Invite staff with the correct roles.
- [ ] Place a test enquiry from the menu on a phone; confirm it opens WhatsApp with the right message and appears in Admin → Orders & enquiries.
- [ ] Submit the Contact form; confirm the message arrives in the Messages tab.
- [ ] Mark a product Sold out in Admin and confirm the menu shows it and disables ordering.
- [ ] Edit a setting and confirm the footer and Contact page update.
- [ ] Check `/sitemap.xml`, `/robots.txt`, and share a link in WhatsApp to confirm the preview card.
- [ ] Run Lighthouse on the homepage and menu on a mobile profile; fix anything below 90.
- [ ] Look at every page at 360, 390, 768, 1024 and 1440 px widths.
- [ ] Confirm the production site never shows "Photo coming soon" for items the owner has photos for.

## E. After launch
- Review Admin → Audit logs periodically.
- Add a shared rate limiter if the Contact form or ordering is abused.
- Keep dependencies updated (`npm outdated`) and rotate the Firebase service-account key if it was ever shared.


## Added in the performance / theme update

- [ ] Copy `.env.example` to `.env.local` (and add the same values on the host). Set `NEXT_PUBLIC_SITE_URL` to the real https address.
- [ ] Deploy the Firestore changes: `firebase deploy --only firestore` (new `announcements` rules and index for **Banners & events**).
- [ ] Add `public/brand/logo.svg` (white) **and** `public/brand/logo-light.svg` (dark) when the real logo arrives. Both are provisional traces.
- [ ] Open the site in both **Dark** and **Light** mode (toggle in the header) and check the real photos. `DEFAULT_THEME` in `src/lib/theme.ts` decides what first-time visitors see (`"dark"`, `"light"` or `"system"`).
- [ ] Videos must be **MP4 (H.264)**, under ~2 MB, each with a poster image. Keep the original large files outside `public/`.
- [ ] After deploying, run PageSpeed Insights on `/`, `/menu`, `/about`. Submit `/sitemap.xml` in Google Search Console.
- [ ] Test the site on a throttled connection (Chrome DevTools > Network > Slow 4G) and once with the network off after visiting a page (offline page).
- [ ] If you change `public/sw.js`, bump `VERSION` inside it so every visitor gets the update.
