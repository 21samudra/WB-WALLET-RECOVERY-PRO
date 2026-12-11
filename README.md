# WB Wallet Recovery Pro — Web App & Netlify Site

Official web application and product website for **WB Wallet Recovery Pro** (by **SAMBOI**), featuring the live browser-based BIP39 recovery suite, multi-chain balance checker, and Android Google Play test preview gallery.

## Deploy to Netlify

This project is pre-configured for Netlify via `netlify.toml`, `public/_redirects`, and `netlify/functions/balance.ts`:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`
- **Node version**: `22`

### Deploy Options

1. **Git to Netlify**: Connect this repository in Netlify; `netlify.toml` automatically configures the build, SPA routing, and the `/api/balance` serverless function.
2. **Netlify Drop (Drag & Drop)**: Run `npm run build` and drag the generated `dist/` folder into Netlify Drop. The balance checker automatically falls back to CORS-enabled public blockchain endpoints when deployed without serverless functions.

## Local Development

- `npm run dev` — Start local dev server on port 3000
- `npm run build` — Build production static bundle into `dist/`
- `npm run lint` — Run TypeScript type checks
