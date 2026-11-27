# Admin setup

1. Finish docs/FIREBASE_SETUP.md (project, credentials in `.env.local`, rules deployed).
2. In Firebase console > Authentication > Settings > Authorized domains, make sure your site domain (and `localhost`) is listed.
3. Create the first super admin:
   ```bash
   npm run create-admin -- owner@example.com "Owner Name"
   ```
   Open the printed link, set a password, then sign in at `/admin/login`.
4. More administrators will be invited from the Administrators page (built in a later step).

## How access works
- Sign-in happens with Firebase Auth in the browser, then the server verifies the token, checks `admins/{uid}` (must exist and be active) and issues an HTTP-only session cookie valid for 5 days.
- The role is read from Firestore on every request. Pages and actions call `requireAdmin(permission)`; the `proxy.ts` redirect is only a convenience.
- Roles: SUPER_ADMIN (everything), ADMIN (content, orders, settings), EDITOR (content), ORDER_MANAGER (orders only).
