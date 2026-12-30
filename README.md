# Nông Ký / Agri-Book Client v0.9.0
Next.js 16 Pages Router frontend mock. No backend required. Admin Console is a separate app/repo.
## Run
npm ci
cp .env.example .env.local
npm run dev
Open http://localhost:3000/workspace. Use npm test, npm run build, npm start for production test.
## Routes
/workspace, /workspace/journal, /workspace/farm, /workspace/finance, /workspace/iot, /workspace/knowledge, /workspace/knowledge/category/[id], /workspace/knowledge/article/[id], /workspace/tenants, /workspace/ai, /workspace/settings, /workspace/menu.
No embedded Admin Console. NEXT_PUBLIC_ADMIN_URL is configured at build time; client links to the separate admin app. Old workspace hash links migrate to page URLs. Root also opens dashboard.
## Design and boundaries
Real Pages Router route files and persistent React shell; existing interactive rendering runtime remains legacy DOM-driven for this migration to avoid losing behavior. mock-store.js keeps prior browser storage keys and data; same origin preserves existing records. Data from the old app on different origin requires explicit import/migration. PWA uses an offline shell; no server synchronization. Do not use the prototype with sensitive or production data. Admin and Client localStorage are separate when deployed at separate origins. They cannot share tenant state or publish changes until backend integration.
## Backend handoff
Read docs/backend-contract.md and docs/ANTIGRAVITY-BACKEND-PROMPT.md. Contract is proposed, not implemented. See docs/legacy-history.md for previous feature history.

## v0.9 UX
Route transitions and progress, reduced motion support, severity-aware toast, local notification inbox with read state and actionable links. No push or live alerts.
Photo-based crop inspection flow with local image preview, selected-symptom mock triage and per-tenant report history. No AI image inference, server upload or actual disease diagnosis. Photos are not retained in history.


## Google OAuth (required)

Set production Vercel environment variables `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET` (unique random secret per app), and `NEXTAUTH_URL=https://agri-book-henna.vercel.app`. Register `https://agri-book-henna.vercel.app/api/auth/callback/google` in Google Cloud OAuth Web client redirect URIs. Verified Google users get separate browser-local mock data namespaces. Legacy anonymous mock data is not automatically imported. Opening the PWA requires online authentication.

All app routes and data APIs require authentication. Missing OAuth configuration fails closed. Tables default to 10 rows per page, with 25 and 50 row options.
