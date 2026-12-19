# Petal by Wizang — Step-by-Step Setup Guide (Cloudflare, Clerk, Dodo Payments, PostHog & Sentry)

This guide walks through every credential and dashboard setting needed to run **Petal** (`apps/marketing` + `apps/app` + `apps/worker`) end-to-end in local development and production.

---

## 0. Current `.env` Status (What Is Already Filled vs. Empty)

Before you start, here is what is currently configured vs. empty on this machine:

- **Already pre-filled & working:**
  - **Neon Postgres (`DATABASE_URL`):** Pre-filled in root `.env.local`, `apps/app/.env.local`, and deployed as a Cloudflare Worker secret (`DATABASE_URL`) on `burnguard-edge`.
  - **Cloudflare Worker URL (`NEXT_PUBLIC_WORKER_URL`):** `https://burnguard-edge.ideopark-help.workers.dev` (pre-filled in `apps/marketing/.env.local` and `apps/app/.env.local`).
  - **Cloudflare Account & KV IDs:** `CLOUDFLARE_ACCOUNT_ID=70035ed380e0f6018f64883037f0215f` and `CLOUDFLARE_KV_NAMESPACE_ID=91ff04c632734b2b992c260f9bef202d` are already filled in `apps/app/.env.local`.
  - **Demo Key (`BG_DEMO_API_KEY`):** Pre-filled in `apps/marketing/.env.local` for the homepage live sandbox.
  - **PostHog Default Host (`NEXT_PUBLIC_POSTHOG_HOST`):** `https://us.i.posthog.com` is set by default.
- **Currently `<EMPTY>` (need your dashboard keys):**
  - **Cloudflare KV API Token:** `CLOUDFLARE_API_TOKEN` in `apps/app/.env.local` *(could not be created automatically because our Cloudflare OAuth MCP connection returned HTTP `403` — OAuth lacks `Account API Tokens Write` / `API Tokens Write` permission)*.
  - **Clerk Auth:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` in `apps/app/.env.local`.
  - **Dodo Payments:** `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_KEY`, `DODO_PRODUCT_PRO`, `DODO_PRODUCT_SCALE`, `DODO_PRODUCT_FOUNDING`, `DODO_PRODUCT_SETUP` in `apps/app/.env.local`.
  - **PostHog Project Token:** `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` is currently `<EMPTY>` in both `apps/marketing/.env.local` and `apps/app/.env.local`.
  - **Sentry DSNs:** `SENTRY_DSN` and `NEXT_PUBLIC_SENTRY_DSN` are currently `<EMPTY>` in both `apps/marketing/.env.local` and `apps/app/.env.local`.

---

## 1. Cloudflare Setup (API Token for Real-Time KV Sync)

### What is already deployed on Cloudflare
- Worker script: `burnguard-edge` (`https://burnguard-edge.ideopark-help.workers.dev`)
- Workers KV binding `BG_KV`: namespace ID `91ff04c632734b2b992c260f9bef202d` (already seeded with 110,917 disposable email domains across `disp_shard:*` keys)
- Worker encrypted secret: `DATABASE_URL` (for async `waitUntil` writes to Neon `check_logs` and `monthly_usage`)

### Why you need one API token in `apps/app`
When a user creates an API key, revokes a key, saves project rules, toggles Emergency Freeze, or upgrades via Dodo Payments in `apps/app`, the server calls Cloudflare's REST API (`PUT /accounts/{account_id}/storage/kv/namespaces/{namespace_id}/values/key:{sha256_hash}`) so the edge worker gets the update in under 1 second.

### Step-by-step: Create the scoped token
1. Log into the [Cloudflare Dashboard](https://dash.cloudflare.com/) using `ideopark.help@gmail.com`.
2. In the left sidebar or top-right profile menu, go to **Manage Account → Account API Tokens** *(or **My Profile → API Tokens**)*:
   - Click **Create Token**.
   - Scroll down to **Create Custom Token** and click **Get started**.
3. Configure the token:
   - **Token name:** `Petal App KV Sync`
   - **Permissions:**
     - Resource group: `Account` → `Workers KV Storage` → `Edit`
   - **Account Resources:**
     - `Include` → `Ideopark.help@gmail.com's Account` (`70035ed380e0f6018f64883037f0215f`)
4. Click **Continue to summary** → **Create Token**.
5. **Copy the token immediately** (Cloudflare only shows it once) and paste it into `apps/app/.env.local`:

```env
CLOUDFLARE_ACCOUNT_ID=70035ed380e0f6018f64883037f0215f
CLOUDFLARE_KV_NAMESPACE_ID=91ff04c632734b2b992c260f9bef202d
CLOUDFLARE_API_TOKEN=your_copied_cloudflare_kv_token
```

> **Note:** Keep `apps/worker` untouched—never paste `CLOUDFLARE_API_TOKEN` into `apps/marketing` or client code.

---

## 2. Clerk Setup (Authentication & Subdomain Sessions)

`apps/app` uses `@clerk/nextjs` with Next.js 16 (`src/proxy.ts` + `<ClerkProvider>` + built-in `/sign-in` and `/sign-up` routes).

### Step-by-step: Create your Clerk application
1. Go to the [Clerk Dashboard](https://dashboard.clerk.com/) and sign in.
2. Click **Create application**:
   - **Application name:** `Petal`
   - **Sign-in options:** Toggle on **Email**, **Google**, and **GitHub** (best for developer tools).
   - Click **Create application**.
3. In the left sidebar, open **Configure → API Keys**:
   - Ensure the **Next.js** tab is selected.
   - Copy **Publishable key** (`pk_test_...`) and **Secret key** (`sk_test_...`).
4. Paste them into `apps/app/.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_secret_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_URL=/
```

5. **Enable Founder Admin access (`/admin`)**:
   Add the email address you sign in with (and/or your Clerk user ID `user_...`) to `apps/app/.env.local`:

```env
ADMIN_EMAILS=you@yourdomain.com
ADMIN_CLERK_USER_IDS=
```

### Going to production with Clerk (`app.yourdomain.com`)
1. In Clerk Dashboard, switch the top environment selector from **Development** to **Production** (create Production instance if prompted).
2. Add your production domain (`yourdomain.com`) and app subdomain (`app.yourdomain.com`) under **Configure → Domains**, and follow Clerk's DNS `CNAME` instructions (`clerk.yourdomain.com`, etc.).
3. In Vercel for `apps/app`, replace `pk_test_...` / `sk_test_...` with your `pk_live_...` / `sk_live_...` keys.

---

## 3. Dodo Payments Setup (Products, API Key & Webhooks)

`apps/app` uses `dodopayments` for checkout sessions (`POST /api/billing/checkout`) and `standardwebhooks` for strict signature verification (`POST /api/webhooks/dodo`).

### Step 1: Switch to Test Mode
1. Log into the [Dodo Payments Dashboard](https://app.dodopayments.com/).
2. Toggle **Test Mode** ON in the sidebar (`https://test.dodopayments.com` API mode). Always test end-to-end in Test Mode before switching to Live Mode.

### Step 2: Create the 4 Petal Products
Go to **Products → Create Product** in **Test Mode** and create these four products, saving each generated `pdt_...` **Product ID**:

| Product Name | Billing Type | Price | Env Variable | Plan Limit Synced |
| :--- | :--- | :--- | :--- | :--- |
| **Petal Founding Pass** | One-time payment | `$49.00 USD` | `DODO_PRODUCT_FOUNDING` | `50,000` checks/mo · 5 projects |
| **Petal Pro** | Subscription (Monthly) | `$19.00 USD/mo` | `DODO_PRODUCT_PRO` | `50,000` checks/mo · 5 projects |
| **Petal Scale** | Subscription (Monthly) | `$49.00 USD/mo` | `DODO_PRODUCT_SCALE` | `250,000` checks/mo · 100 projects |
| **Done-For-You Hardening** | One-time payment | `$299.00 USD` | `DODO_PRODUCT_SETUP` | Service purchase (no tier reset) |

### Step 3: Create the Dodo API Key
1. Go to **Developer → API Keys → Create API Key** (still in Test Mode).
2. Give it a name (`Petal App Local Test`), grant checkout & webhook/product read permissions (or **Checkout & customer portal** / **Full access**), and create it.
3. Copy the key (`dodo_test_...`) into `apps/app/.env.local`.

### Step 4: Configure the Webhook Endpoint & Signing Secret
Because Dodo cannot deliver webhooks directly to `localhost:3001`, use a tunnel during local testing:

1. Start `apps/app` locally on port `3001` (`npm run dev`), and in another terminal start a tunnel (e.g. `ngrok http 3001`, or use your deployed Vercel `https://app.yourdomain.com` URL in production).
2. Copy the public HTTPS URL (e.g. `https://abc123.ngrok-free.app`).
3. In Dodo Dashboard (Test Mode), go to **Developer → Webhooks → Add Endpoint**:
   - **Endpoint URL:** `https://abc123.ngrok-free.app/api/webhooks/dodo` *(in production: `https://app.yourdomain.com/api/webhooks/dodo`)*
   - **Subscribed events** *(check all 5)*:
     - `payment.succeeded`
     - `subscription.active`
     - `subscription.renewed`
     - `subscription.cancelled`
     - `subscription.expired`
4. Create the endpoint and copy its **Signing Secret** (`whsec_...`).
5. Put everything into `apps/app/.env.local`:

```env
DODO_PAYMENTS_API_KEY=dodo_test_your_key_here
DODO_PAYMENTS_WEBHOOK_KEY=whsec_your_signing_secret_here
DODO_PAYMENTS_ENVIRONMENT=test_mode
DODO_PRODUCT_PRO=pdt_...
DODO_PRODUCT_SCALE=pdt_...
DODO_PRODUCT_FOUNDING=pdt_...
DODO_PRODUCT_SETUP=pdt_...
```

> **Production reminder:** When ready for real payments, toggle **Test Mode OFF**, re-create the 4 products in Live Mode, generate a `dodo_live_...` API key, create the production webhook pointing to `https://app.yourdomain.com/api/webhooks/dodo`, and set `DODO_PAYMENTS_ENVIRONMENT=live_mode` in Vercel.

---

## 4. PostHog & Sentry Setup (Optional, Recommended Before Launch)

Both `apps/marketing` and `apps/app` already have `src/instrumentation-client.ts`, `src/instrumentation.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, and `next.config.ts` wired up—you only need to paste the two project tokens into **both** `apps/marketing/.env.local` and `apps/app/.env.local` (and Vercel).

### PostHog (Product Analytics)
1. Log into [PostHog](https://app.posthog.com/) and open **Project Settings** (gear icon, bottom-left).
2. Copy **Project API Key** (starts with `phc_...`) and verify your ingest host (`https://us.i.posthog.com` for US Cloud, or `https://eu.i.posthog.com` for EU Cloud).
3. Set in **both** `apps/marketing/.env.local` and `apps/app/.env.local`:

```env
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=phc_your_project_token
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

### Sentry (Error Monitoring)
1. Log into [Sentry](https://sentry.io/) → **Projects → Create Project → Next.js**.
2. Copy the generated **DSN** (`https://...@o....ingest.us.sentry.io/...`).
3. Set in **both** `apps/marketing/.env.local` and `apps/app/.env.local`:

```env
SENTRY_DSN=https://your_key@o0.ingest.us.sentry.io/0
NEXT_PUBLIC_SENTRY_DSN=https://your_key@o0.ingest.us.sentry.io/0
```

---

## 5. End-to-End Local Verification Checklist

Once you've updated `apps/app/.env.local`:

1. Start both Next.js apps in separate terminals:
   - Terminal 1 (`apps/marketing` on `http://localhost:3000`): `npm run dev`
   - Terminal 2 (`apps/app` on `http://localhost:3001`): `npm run dev`
2. Check health endpoint: visit `http://localhost:3001/api/health` and confirm:
   ```json
   {
     "status": "ok",
     "service": "petal-app",
     "configured": {
       "clerk": true,
       "database": true,
       "dodo": true,
       "cloudflareKvSync": true
     }
   }
   ```
3. Open `http://localhost:3001`, sign up via Clerk, and confirm you land on `"Production App Overview"`.
4. Go to **API Keys**, generate a `bg_live_...` key, verify the badge reads **`Synced to Edge KV`**, and copy the key.
5. Paste that key into the **Send Live Test Event** card on `/` with `bot.trial+1@gmail.com` and click **Send Check**:
   - Confirm `"canonicalEmail": "bottrial@gmail.com"` comes back in under ~50ms.
   - Open **Live Logs** (`/logs`) and verify the new event appears in Postgres.
6. Go to **Edge Rules** (`/rules`), toggle **Free Tier Emergency Freeze** ON, and hit Save — verify `Synced to 1 edge key(s)`. Turn Freeze back OFF afterward.
7. Go to **Billing** (`/billing`), click **Choose Founding Pass**, complete a Dodo **Test Mode** checkout, and verify the webhook upgrades your account plan to `founding` (`50,000` checks/month).

---

## 6. Vercel Deployment Checklist (Split Root + `app.` Subdomain)

Deploy `apps/marketing` and `apps/app` as **two separate Vercel projects** from the same GitHub repository (`Terazap/Petal-by-Wizang`):

1. **Vercel Project 1 — Marketing (`yourdomain.com` & `www.yourdomain.com`)**
   - **Root Directory:** `apps/marketing`
   - **Env Vars:** `NEXT_PUBLIC_WORKER_URL`, `NEXT_PUBLIC_APP_URL=https://app.yourdomain.com`, `BG_DEMO_API_KEY`, `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST`, `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`
2. **Vercel Project 2 — Console (`app.yourdomain.com`)**
   - **Root Directory:** `apps/app`
   - **Env Vars:** `DATABASE_URL`, `NEXT_PUBLIC_WORKER_URL`, `NEXT_PUBLIC_APP_URL=https://app.yourdomain.com`, `NEXT_PUBLIC_MARKETING_URL=https://yourdomain.com`, live Clerk keys, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_KV_NAMESPACE_ID`, `CLOUDFLARE_API_TOKEN`, live Dodo keys + `DODO_PAYMENTS_ENVIRONMENT=live_mode`, `ADMIN_EMAILS`, PostHog, and Sentry.
