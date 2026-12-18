# Complete Tech Stack & Architecture
**Product:** BurnGuard (AI Trial & Token Abuse Shield)  
**Design Goal:** Fast edge response (`< 20ms`), `$0/month` idle burn, simple to maintain by 1 developer.

---

## 1. The Stack (All Compulsory Tools + Where Each Fits)

| Layer | Technology | Exact Role in BurnGuard | Why This Tool |
| :--- | :--- | :--- | :--- |
| **Marketing Site & Docs** | **Next.js (App Router, TypeScript)** — `apps/marketing` | Root domain (`/`): landing page, live email tester, pricing, docs | Isolated deploy so marketing edits never risk breaking the product app |
| **Main Product App** | **Next.js (App Router, TypeScript)** — `apps/app` | `app.` subdomain (`app.yourdomain.com`): dashboard, rules, keys, logs, Dodo webhooks | Runs independently from marketing; fast full-stack dashboard |
| **UI Components** | **shadcn/ui + Tailwind CSS** | All dashboard tables, rule toggles, charts, forms, code blocks | Clean developer-tool look out of the box, zero CSS lock-in |
| **App Hosting** | **Vercel** | Hosts `apps/marketing` (root) and `apps/app` (`app.` subdomain) as separate deployments | Zero-config deploys, fast previews, generous free/hobby tier |
| **Edge API & Shield** | **Cloudflare Workers + Cloudflare KV** *(+ Durable Objects in V2)* | Runs `POST /v1/check-signup`, `POST /v1/check-budget`, `POST /v1/report-usage`, and Cron jobs | Runs in 300+ cities near users in `< 15ms`; handles high request volume for pennies |
| **Database** | **Neon (Serverless Postgres + `@neondatabase/serverless`)** | Stores users, projects, hashed API keys, project rules, and check logs | Works natively over HTTP/WebSockets in both Vercel and Cloudflare Workers |
| **Auth** | **Clerk** | Sign-up, login, Google/GitHub OAuth, and shared session across root and `app.` subdomain | Zero custom auth UI to build; supports cross-subdomain sessions out of the box |
| **Payments** | **Dodo Payments** | Global subscriptions (`$19/mo`, `$49/mo`), `$49` Founding Pass, tax/VAT handling (MoR) | Works cleanly from India for global USD cards without a US LLC |
| **Product Analytics** | **PostHog** | Tracks homepage live-test usage, signup funnel, SDK key creation, and rule clicks | Generous 1M free events/mo; shows exactly where users drop off |
| **Error Monitoring** | **Sentry** | Captures Next.js errors, Dodo webhook failures, and Cloudflare Worker exceptions | Alerts immediately if anything breaks in production |
| **SDK Package** | **TypeScript (`tsup` -> npm)** | `npm i burnguard` lightweight client wrapper (`< 5KB`) | Zero dependencies, works in Node, Edge, Bun, Workers |

---

## 2. How the Pieces Talk to Each Other (System Architecture)

```text
[ Customer's App (Next.js / Express / AI Agent) ]
        │
        │  1. Fast Edge Check (POST /v1/check-signup or /v1/check-budget)
        │     Header: Authorization: Bearer bg_live_xxx
        ▼
[ Cloudflare Worker (Edge API) ]
   ├── Reads API key hash + project rules from ──► [ Cloudflare KV (Sub-5ms Cache) ]
   ├── Checks 50k+ disposable domains from     ──► [ Cloudflare KV ]
   ├── Increments IP / user USD spend in       ──► [ Cloudflare KV / Durable Objects ]
   ├── Checks MX DNS records via               ──► [ Cloudflare 1.1.1.1 DoH ]
   └── Async writes event log (waitUntil) to   ──► [ Neon Postgres ]
        │
        │  2. Returns JSON verdict in ~10–20ms
        ▼
[ Customer's App allows/blocks request ]


[ Marketing Site (apps/marketing on Vercel: yourdomain.com) ]
   ├── Calls live public demo endpoint on      ──► [ Cloudflare Worker ]
   ├── Product Analytics                       ──► [ PostHog ]
   └── Errors                                  ──► [ Sentry ]


[ Main App (apps/app on Vercel: app.yourdomain.com) ]
   ├── Sign-up / Login / Session               ──► [ Clerk ]
   ├── CRUD (projects, keys, rules, logs)      ──► [ Neon Postgres ]
   ├── Syncs rule/key changes immediately to   ──► [ Cloudflare KV via Cloudflare API ]
   ├── Checkout & Subscriptions                ──► [ Dodo Payments -> /api/webhooks/dodo ]
   ├── User Behavior & Funnels                 ──► [ PostHog ]
   └── Crash & Webhook Errors                  ──► [ Sentry ]
```

**Why splitting Marketing (`yourdomain.com`) + App (`app.yourdomain.com`) + Worker (`edge.yourdomain.com`) is ideal:**
1. Updating landing copy, pricing, or docs on `apps/marketing` never touches or risks breaking `apps/app` or live customer traffic.
2. When a customer's app calls `POST /v1/check-signup` or `POST /v1/check-budget`, it hits **Cloudflare Workers + KV** directly—never waiting on cold Next.js serverless functions or distant Postgres connections.
3. Logging to Neon Postgres happens inside `ctx.waitUntil(...)` over HTTP **after** the response is already sent back to the customer, so database writes add **0ms** to customer latency.

---

## 3. Core Database Schema (Neon Postgres)

Keep v1 to **5 clean tables**:

1. **`users`** (linked to Clerk `clerk_user_id`)
   - `id`, `clerk_user_id`, `email`, `plan` (`free` | `pro` | `scale` | `founding`), `dodo_customer_id`, `monthly_check_limit`, `created_at`
2. **`projects`**
   - `id`, `user_id`, `name`, `trial_value_usd` (default `0.50`, used to calculate "Estimated Money Saved"), `rules_json` (disposable check, alias check, MX check, max IP signups, free USD cap, pro USD cap, emergency freeze flag), `created_at`
3. **`api_keys`**
   - `id`, `project_id`, `name`, `key_prefix` (`bg_live_xxxx`), `key_hash` (SHA-256), `status` (`active` | `revoked`), `last_used_at`, `created_at`
4. **`check_logs`**
   - `id`, `project_id`, `event_type` (`signup` | `budget` | `usage`), `verdict` (`allow` | `block`), `reason`, `identifier_hash`, `domain`, `model`, `cost_usd`, `est_saved_usd`, `latency_ms`, `created_at`
5. **`monthly_usage`**
   - `project_id`, `month` (`YYYY-MM-01`), `checks_count`, `blocked_count`, `est_saved_usd`

### Cloudflare KV Key Layout (Edge Storage)
- `key:{sha256_hash}` → `{ projectId, userId, status, monthlyLimit, rules }` (synced whenever user edits keys/rules)
- `disp:{domain}` → `"1"` (50,000+ disposable email domains)
- `mx:{domain}` → `"valid" | "invalid"` (TTL: 24 hours)
- `ip:{projectId}:{ipHash}:{YYYY-MM-DD}` → integer count (TTL: 24 hours)
- `email:{projectId}:{canonicalEmailHash}` → `"1"` (TTL: 30 days)
- `spend:{projectId}:{userId}:{YYYY-MM}` → floating-point USD spent + request timestamps (TTL: 32 days)

---

## 4. Latency & Cost Budget

### Latency Targets
- `POST /v1/check-signup`: **< 25ms** (cached MX), **< 120ms** (cold MX lookup)
- `POST /v1/check-budget`: **< 15ms** (pure KV read/write)
- `POST /v1/report-usage`: **< 10ms** (returns `202 Accepted` immediately; updates counters in `waitUntil`)

### Monthly Operating Cost (Starting Out)
- **Vercel:** `$0` (Hobby plan; upgrade to Pro `$20/mo` only once revenue starts or for commercial team rules)
- **Cloudflare Workers + KV:** `$0` free tier (`100,000` requests/day free), `$5/mo` Workers Paid plan once you scale (`10M` requests included)
- **Neon + Clerk:** `$0` free tier
- **Dodo Payments:** `$0/month` fixed fee (pay per transaction only when you make a sale)
- **PostHog:** `$0` (up to `1M` events/month free)
- **Sentry:** `$0` (Developer free tier: `5,000` errors/month)

**Total fixed cost to launch and get your first `$1,000`:** **`$0–$5/month` + domain (`~$10/year`).**

---

## 5. Folder Structure (Monorepo Layout)

Clean, simple layout so one person can navigate everything easily:

```text
burnguard/
├── apps/
│   ├── marketing/            # Next.js (App Router) on root `/` — Landing, live tester, pricing, docs
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   ├── pricing/
│   │   │   └── docs/
│   │   └── ...
│   ├── app/                  # Next.js (App Router) on `app.` subdomain — Dashboard, Clerk, Dodo
│   │   ├── app/
│   │   │   ├── page.tsx      # Overview ("Money Saved", live feed)
│   │   │   ├── rules/
│   │   │   ├── keys/
│   │   │   ├── billing/
│   │   │   └── api/
│   │   │       └── webhooks/dodo/route.ts
│   │   └── ...
│   └── worker/               # Cloudflare Worker (Wrangler + plain TypeScript Web Fetch router)
│       ├── src/
│       │   ├── index.ts      # Routes: /v1/check-signup, /v1/check-budget, /v1/report-usage
│       │   ├── signup.ts     # Email normalization, disposable check, MX check, IP check
│       │   ├── budget.ts     # Model pricing map, USD cap & burst checks
│       │   └── sync.ts       # Cron job to refresh disposable domains in KV
│       └── wrangler.toml
├── packages/
│   └── sdk/                  # npm package (`burnguard`) built with tsup
│       ├── src/index.ts
│       └── package.json
└── docs/
    ├── PRD.md
    ├── FEATURES.md
    ├── TECH_STACK.md
    └── Wizang-Petal_engineering-rules.txt
```

---

## 6. Environment Variables Checklist

### `apps/marketing` (Vercel — root domain)
- `NEXT_PUBLIC_WORKER_URL` *(e.g. `https://edge.yourdomain.com` for the public live tester)*
- `NEXT_PUBLIC_APP_URL` *(e.g. `https://app.yourdomain.com`)*
- `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST`
- `SENTRY_DSN`

### `apps/app` (Vercel — `app.` subdomain)
- `DATABASE_URL` *(Neon Postgres connection string)*
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` / `CLERK_WEBHOOK_SECRET`
- `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_KV_NAMESPACE_ID` / `CLOUDFLARE_API_TOKEN` *(for syncing project rules/keys to KV)*
- `DODO_PAYMENTS_API_KEY` / `DODO_WEBHOOK_SECRET`
- `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST`
- `SENTRY_DSN`

### `apps/worker` (Cloudflare)
- `DATABASE_URL` *(Neon serverless HTTP URL for async `waitUntil` log writes)*
- `SENTRY_DSN` *(optional lightweight error reporting)*
- KV binding: `BG_KV`

---

## 7. Security & Privacy Rules (Built In From Day 1)
1. **Never log raw visitor emails or raw IPs in analytics logs if not needed**—hash IPs with a per-project salt, and allow masking emails (`m***@gmail.com`) in the dashboard.
2. **Never store raw API keys**—only SHA-256 hashes.
3. **Fail-open SDK by default**—if a developer's server can't reach Cloudflare within `1.5s`, don't lock out their legitimate customers.
4. **Verify Dodo webhook signatures strictly** before upgrading any user plan or raising quotas.
