# Petal by Wizang

Edge trial abuse & AI token spend shield built with Next.js 16, Cloudflare Workers + KV, Neon Serverless Postgres, Clerk, and Dodo Payments.

## Monorepo Structure

- `apps/marketing` — Public marketing site, live edge email tester sandbox, pricing, quickstart docs, and auth preview (`/`).
- `apps/app` — Authenticated customer console on `app.` subdomain: Workspace projects, SHA-256 API keys, rule builder + real-time Cloudflare KV sync, live check logs inspector, Dodo Payments checkout & webhook handler, and founder admin metrics.
- `apps/worker` — Cloudflare Worker + Workers KV edge API (`POST /v1/check-signup`, `POST /v1/check-budget`, `POST /v1/report-usage`) with async Neon Postgres logging via `waitUntil`.
- `db/schema.sql` — Neon Postgres schema (`users`, `projects`, `api_keys`, `check_logs`, `monthly_usage`).
- `docs/` — Product requirements, feature breakdown, engineering rules, and stack architecture.

## Local Development

1. Apply `db/schema.sql` to your Neon Postgres database.
2. Start the Cloudflare edge worker (`apps/worker`): `npm install && npm run dev`.
3. Copy `apps/app/.env.example` to `apps/app/.env.local` with your Neon, Clerk, Cloudflare KV, and Dodo credentials, then run:
   - `apps/marketing`: `npm install && npm run dev` (`http://localhost:3000`)
   - `apps/app`: `npm install && npm run dev` (`http://localhost:3001`)
