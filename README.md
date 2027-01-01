# Online Perks — website + Android starter

A responsive, installable PWA that combines Cashback Symbol and Refer Perks. The included starter has offer search/category filters, demo offers, YouTube channel link, sign-up/login UI, offer submission UI, and a Supabase schema for shared accounts and moderated offers.

## Quick preview

Open `index.html` in a browser. Demo offers work without a backend. For PWA install/offline support, serve the folder over HTTPS (or localhost); service workers do not run from ordinary `file://` paths.

## Connect shared accounts and offers (Supabase free tier)

1. Create a Supabase project and open **SQL Editor**.
2. Run `supabase-schema.sql`.
3. Copy `config.js.example` to `config.js` and add your project's URL and public anon/publishable key.
4. Add `<script src="config.js"></script>` before `app.js` in `index.html` (after the Supabase CDN script).
5. Create an account in the app. In Supabase SQL Editor, grant your account admin role using the commented SQL at the bottom of `supabase-schema.sql`.
6. Add offers to `public.offers` using the Supabase table editor. Only published offers are shown publicly. Submissions enter `pending` and require admin review.

Never put a Supabase `service_role` key or payment secret in browser code. Admin role is stored in the database and protected by row-level security policies. Review policies and test with separate user/admin accounts before public launch.

## Deploy the website free

Deploy this folder as a static site using Netlify, Cloudflare Pages or GitHub Pages. Add `config.js` as a deploy-time file/environment-managed config; it contains only the public anon key. HTTPS is required for PWA installation. Connect your own domain later if desired.

## Android app

This project is PWA-first and includes Capacitor configuration. For a native Android project, install Node.js and Android Studio, then run from this folder:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Build an APK/AAB from Android Studio. Android Studio/SDK and a compatible build environment are required. The website remains the same codebase. The PWA can also be installed directly from Chrome without publishing an APK.

## Important before public launch

- Replace demo offer text with current, verified offer details and real official links.
- Add expiry date, terms, source/partner, last-verified date, and affiliate disclosure fields/workflow.
- Add an admin interface for approving/rejecting submissions and editing offers (the database roles/policies are prepared; the current UI is the public MVP).
- Publish real Privacy Policy, Terms, Disclaimer and contact details. Do not collect payment information until a compliant payment provider and server-side flow are designed.
- Use only offers and referral links you are allowed to share. Clearly disclose affiliate/referral relationships and do not promise guaranteed cashback.

## Current implementation limits

This is a working front-end starter, not a deployed production service. Supabase authentication and submissions become active after configuration. The current starter does not yet include the full admin management screens, payment processing, push notifications, analytics, or an APK binary. No user data is sent anywhere in demo mode.
