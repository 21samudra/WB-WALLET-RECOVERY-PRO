# WB Wallet Recovery Pro — Web App & Netlify Site

Official web application for **WB Wallet Recovery Pro** (by **SAMBOI**), with local BIP39 seed recovery, offline 12/24-word mnemonic generation, multi-chain balance checking (BTC/ETH/SOL), and Firebase-backed Google Sign-In for Android closed-testing registrations.

## Deploy to Netlify

This project is pre-configured for Netlify via `netlify.toml`, `public/_redirects`, and `netlify/functions/balance.ts`:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`
- **Node version**: `22`

### Important: Enable Google Sign-In on Your Netlify Domain

After deploying to Netlify, add your Netlify hostname (for example, `your-site.netlify.app`) under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In popups work on your live Netlify URL.

## Local Development

- `npm run dev` — Start local dev server on port 3000
- `npm run build` — Build production static bundle into `dist/`
- `npm run lint` — Run TypeScript type checks
