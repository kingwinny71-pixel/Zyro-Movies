# ZYRO MOVIES — Production Deployment Guide

This project is pre-configured for **Firebase Hosting** (`firebase.json` and `.firebaserc`) with React Router SPA rewrites, production HTTP security headers, asset caching, and Cloud Firestore Security Rules.

> **Important:** Do **not** deploy until you have reviewed all legal placeholders, verified `firestore.rules`, and authorized the deployment.

---

## 1. Prerequisites

- Node.js 20+ (or Bun)
- Firebase CLI installed globally:
  ```bash
  npm install -g firebase-tools
  firebase login
  ```
- Confirm `.firebaserc` points to your target Firebase project ID:
  - Currently set to: `gen-lang-client-0737549723`
  - Firestore database ID in `firebase.json`: `ai-studio-459349c6-7e4e-4647-a037-a709aa325fe5`

---

## 2. Pre-Deployment Checklist

1. **Replace legal placeholders** in:
   - `src/pages/PrivacyPolicyPage.tsx` (`[YOUR LEGAL ENTITY NAME]`, `[privacy@yourdomain.com]`, `[EFFECTIVE DATE]`, `[JURISDICTION]`, `[BUSINESS MAILING ADDRESS]`)
   - `src/pages/TermsPage.tsx` (`[YOUR LEGAL ENTITY NAME]`, `[legal@yourdomain.com]`, `[EFFECTIVE DATE]`, `[JURISDICTION]`)
   - `src/pages/ContactPage.tsx` (`SUPPORT_EMAIL`)
   - `src/pages/CopyrightPage.tsx` (`COPYRIGHT_EMAIL`, `[DESIGNATED AGENT NAME]`, `[BUSINESS MAILING ADDRESS]`)
2. **Firebase Authentication setup** (Firebase Console → Authentication):
   - Confirm **Google** sign-in is enabled.
   - Optional: Enable **Email/Password** under Sign-in method if you want email registration/login.
   - Under **Settings → Authorized domains**, add your production domain (e.g., `your-project.web.app` and your custom domain `yourdomain.com`).
3. **Firebase Storage rules** (optional, required only if uploading images directly from Admin Studio):
   - Enable Firebase Storage in Firebase Console.
   - Restrict writes strictly to verified administrators and limit file size/content-type to images.
4. **Seed initial catalog** (first run on empty DB):
   - After deployment, sign in with your verified bootstrap admin account (`kingwinny71@gmail.com`) and click **Publish Starter Catalog** or add your own authorized films in **Admin Studio**.
5. **Secrets & Environment Variables**:
   - Never place Firebase Admin credentials, service account JSON files, or private API keys in `src/`, `public/`, or `VITE_*` variables.
   - Optional `VITE_FIREBASE_*` overrides are documented in `.env.example` (public client identifiers only).
6. **Abuse Protection & Rate Limiting**:
   - This app deploys as a static SPA directly talking to Firebase services (no custom backend API server).
   - To add production rate limiting and bot protection on client-to-Firebase traffic, enable **Firebase App Check** (reCAPTCHA Enterprise) in Firebase Console → App Check and enforce it on Cloud Firestore, Storage, and Authentication.
   - If you later add a backend contact-form relay or custom REST API (e.g., Cloud Functions for Firebase), enforce server-side rate limiting per IP/UID (e.g., Cloud Armor or Redis/token-bucket middleware) and validate all inputs server-side.

---

## 3. Build & Verify Commands

Run these commands from the project root before deploying:

```bash
# Install dependencies (if not already installed)
npm install

# Type-check TypeScript
npm run lint

# Lint Firestore security rules
npx eslint firestore.rules

# Build production bundle into dist/
npm run build

# Optional: preview the production build locally
npm run preview
```

---

## 4. Deploy to Firebase Hosting

Deploy Firestore Security Rules first, then deploy the static hosting bundle:

```bash
# 1. Verify active Firebase project
firebase use

# 2. Deploy Firestore security rules
firebase deploy --only firestore:rules

# 3. Deploy Hosting site (serves dist/ with SPA routing + security headers)
firebase deploy --only hosting
```

To deploy both together in one command:

```bash
firebase deploy --only firestore:rules,hosting
```

---

## 5. Connect a Custom Domain

1. Open **Firebase Console → Hosting**.
2. Click **Add custom domain** and enter your domain (e.g., `zyromovies.com` or `www.zyromovies.com`).
3. Add the **TXT** ownership verification record provided by Firebase at your DNS registrar (Cloudflare, Namecheap, GoDaddy, Route 53, etc.).
4. Once verified, add the **A** (and optional **AAAA**) DNS records Firebase displays. Remove conflicting A/CNAME records for the same host.
5. Wait for DNS propagation and automatic **SSL/TLS certificate provisioning** (usually minutes to a few hours; HTTPS redirects are handled automatically by Firebase Hosting).
6. Add your custom domain to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works seamlessly on the custom domain.
7. Update `og:url` / canonical references if you add a static prerender step or server-side OG image generator. (Currently `og:url` and `<link rel="canonical">` update dynamically via `window.location.origin`.)

---

## 6. Post-Deployment Verification

- Visit `/`, `/movies`, `/categories`, `/privacy`, `/terms`, `/contact`, `/copyright`, and a nonexistent URL (confirm custom 404 renders).
- Confirm HTTP response headers include `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Content-Security-Policy`.
- Test Google Sign-In popup on the live domain (and confirm `Cross-Origin-Opener-Policy: same-origin-allow-popups` allows the popup to close cleanly).
- Verify a regular non-admin user cannot open `/admin` or write to `/movies`, `/categories`, or `/admins`.
- Verify a regular user cannot read another user's `/users/{uid}`, `/watchlists`, or `/watchHistory`.
