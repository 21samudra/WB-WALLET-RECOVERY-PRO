# WB Wallet Recovery Pro (Web)

Web conversion of the WB Wallet Recovery Pro Expo app, built with React, Vite, Tailwind CSS, `@scure/bip39`, and Express.

## Features

- **Recover (`RECOVER`)**: Find missing BIP39 seed words at positions 1–24 for 11-word or 23-word phrases, plus Turbo Fix Order permutation search (Pro) and Reset.
- **Generate (`GENERATE`)**: Cryptographically generate 12-word or 24-word BIP39 mnemonic phrases using Web Crypto (`crypto.getRandomValues`).
- **Checker (`CHECKER`)**: Look up live BTC, ETH, and SOL wallet balances via the built-in Express `/api/balance` proxy.
- **Pro Upgrade Simulation & Clipboard Actions**: Unlock positions 12–24 and Turbo Fix Order via the simulated upgrade flow, copy individual or all generated/recovered phrases, and open support links.

## Scripts

- `npm run dev` — Start Express + Vite dev server on port 3000
- `npm run build` — Build production client bundle to `dist/`
- `npm run start` — Serve production build with `node server.ts`
- `npm run lint` — Run TypeScript type checking
