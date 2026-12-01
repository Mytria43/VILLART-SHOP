VILLART — SHARED CATALOGUE + ADMIN LOGIN STARTER
Shop: VILLART
WhatsApp orders: +91 7008753840

WHAT THIS VERSION ADDS
- Firebase Email/Password admin sign-in (mobile and desktop).
- Shared Firestore product catalogue: products added by admin appear to all visitors.
- Firestore security rules: public can read products; only one explicitly authorised admin UID can add/delete.
- Responsive website and installable PWA shell.
- WhatsApp checkout.

IMPORTANT
This package is the application code. It does not create or configure a Firebase project for you. Firebase setup is required before the app can connect. Firebase has free usage quotas, but free tiers, limits, and availability can change. A custom domain and Play Store publishing may have separate costs.
Do not publish with the placeholder Firebase config or placeholder admin UID.
The frontend does not contain an admin password. Never put a password or service-account private key in these files.

SETUP A — CREATE FIREBASE PROJECT
1. Open https://console.firebase.google.com and sign in with your Google account.
2. Create a project named villart-store (or another available project ID).
3. Add a Web app in Project Overview > Add app > Web. Copy the Firebase config.
4. Open Authentication > Get started > Sign-in method; enable Email/Password.
5. In Authentication > Users, add your admin user with your email and a strong unique password.
6. Open that user and copy the User UID.
7. Open Firestore Database > Create database. Choose production mode and a nearby region. Firestore location cannot easily be changed later.
8. In Firestore > Rules, replace the rules with the contents of firestore.rules, replacing PASTE_ADMIN_UID_HERE with your exact admin UID. Publish the rules.
9. In firebase-config.js, replace each PASTE_ value with the matching Web app config value. Keep quotes.

SETUP B — PUBLISH
1. Upload all files in this folder to a GitHub repository.
2. In GitHub repository Settings > Pages, select Deploy from a branch, branch main, folder /(root), then Save.
3. Wait for GitHub Pages to publish. Open the HTTPS site.
4. If you already installed the earlier VILLART PWA, close it and reopen after deployment; if old files persist, remove the old home-screen shortcut and reinstall.

SETUP C — USE ADMIN
1. Open the published site on phone or computer.
2. Tap Admin.
3. Sign in with the admin email/password you created in Firebase Authentication.
4. Add product name, price, category and an image URL. Use a public HTTPS image URL.
5. The product should appear in the public catalogue for all visitors.
6. Use Log out on shared devices.

SECURITY NOTES
- Firestore rules restrict writes to the configured admin UID; merely knowing the website URL does not grant product management.
- Do not leave PASTE_ADMIN_UID_HERE in deployed rules.
- Do not enable public writes or public account creation.
- Use a strong password and secure your Google/Firebase account with two-step verification.
- If you later need multiple staff, add role-based authorisation; do not share the owner password.
- Product images in this version use externally hosted image URLs. It does not include image upload/storage.
- Cart is currently per browser session; WhatsApp checkout does not save an order record in a database. Online payments, order tracking, stock management and customer accounts are not included yet.

TROUBLESHOOTING
- "Setup required": firebase-config.js still has placeholders or the app was not redeployed.
- Catalogue fails to load: verify Firestore database exists and its rules were published.
- Login fails: confirm Email/Password provider is enabled and the admin user exists.
- Admin can sign in but cannot add/delete: confirm the UID in firestore.rules matches the Authentication user UID exactly, then publish rules again.
- Use the hosted HTTPS URL for module imports, authentication and PWA install. Opening index.html directly from your computer will not work.
