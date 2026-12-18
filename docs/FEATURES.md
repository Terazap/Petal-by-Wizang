# Complete Feature List (Small to Big)
**Product:** BurnGuard (AI Trial & Token Abuse Shield)  
**Purpose:** Exact breakdown of every feature from tiny UI details to full backend systems, marked with **when** to build it (`[V1: Days 1–14]`, `[V2: Months 2–3]`, `[V3: Months 4–6+]`).

---

## 1. Public Homepage & Live Interactive Hook `[V1]`

- **1.1 Live "Test Any Email or Prompt" Sandbox `[V1]`**
  - A clean input box right in the hero section where any visitor can type an email (`john.doe+spam@gmail.com`, `fake@guerrillamail.com`) without logging in.
  - Clicking **Check** calls our edge endpoint and displays the exact verdict in milliseconds: *Normalized Email*, *Disposable Domain? (Yes/No)*, *MX Valid? (Yes/No)*, *Verdict (Allow/Block)*, and *Latency (`~12ms`)*.
  - Purpose: Proves the product works in 5 seconds before asking anyone to sign up.

- **1.2 Simple ROI Calculator `[V1]`**
  - Two small sliders: *"Monthly free sign-ups"* and *"AI cost per free user"*.
  - Instantly shows *"Estimated monthly money saved by blocking 1 in 6 fake accounts."*

- **1.3 Clean Pricing & Docs Pages `[V1]`**
  - Clear pricing table (Free `$0`, Pro `$19/mo`, Scale `$49/mo`, Founding Pass `$49` one-time).
  - Copy-paste Quickstart docs (5 lines for Next.js App Router, 5 lines for Express/Hono, 1 `curl` command). *Rule: Every code snippet in docs must be tested against the live API before publishing.*

---

## 2. Authentication, Projects & API Key System `[V1]`

- **2.1 Fast Sign-Up & Login `[V1]`**
  - Email/password + Google/GitHub OAuth so developers sign in with one click.

- **2.2 Project Workspaces `[V1]`**
  - Each user can create projects (e.g., *"Prod App"*, *"Staging"*). Free plan allows 1 project; paid plans allow 5–unlimited.
  - Each project has its own isolated rules, counters, logs, and API keys.

- **2.3 API Key Management `[V1]`**
  - Generate keys with clear prefix (`bg_live_...` and `bg_test_...`).
  - Only show the raw key **once** at creation time; store only its **SHA-256 hash** in the database (never store plaintext keys).
  - Show `Last 4 chars`, `Created date`, `Last used timestamp`, and a **1-click Revoke** button.

---

## 3. Sign-Up Abuse Protection (`POST /v1/check-signup`) `[V1 -> V2]`

- **3.1 Email Normalization (Alias & Dot Catcher) `[V1]`**
  - Strips `+tag` suffixes for providers that support them (`gmail.com`, `googlemail.com`, `outlook.com`, `hotmail.com`, `proton.me`, `icloud.com`).
  - Removes dots from the username part of `gmail.com` / `googlemail.com` (`m.o.h.i.t@gmail.com` → `mohit@gmail.com`).
  - Maps `googlemail.com` → `gmail.com`.
  - Saves and compares the **canonical email hash** so the same person cannot claim 10 free trials using variations of one inbox.

- **3.2 Throwaway / Disposable Email Blocker `[V1]`**
  - Checks the email domain against an edge-cached list of `50,000+` known temporary email domains (stored in Cloudflare KV for `< 5ms` lookup).
  - `[V2]` Automated daily Cloudflare Cron job syncs fresh open-source disposable-domain lists + user-reported domains into KV without redeploys.

- **3.3 DNS / MX Record Check `[V1]`**
  - Uses DNS-over-HTTPS (Cloudflare `1.1.1.1`) to check whether the email domain actually has valid MX mail servers. Stops fake typo domains like `asdf@notarealdomain123.com`.
  - Caches valid domain MX results in KV for 24 hours so repeated checks (`gmail.com`, `yahoo.com`) take `< 1ms`.

- **3.4 IP Velocity & Free-Account Cap `[V1]`**
  - Hashes the visitor's IP (privacy-safe, salted SHA-256) and counts how many sign-ups happened from that IP in the last 24h and 30d.
  - Configurable threshold per project (default: max `2` sign-ups per IP per 24 hours, max `1` per canonical email).
  - Supports **Allowlist / Whitelist** for shared office/university IPs (`[V2]`).

- **3.5 Browser / Device Fingerprint Check `[V2]`**
  - Optional tiny client script (`< 3KB`) generating a stable device hash from browser properties.
  - Catches someone clearing cookies and turning on a VPN to make 5 new accounts from the same laptop.

- **3.6 VPN / Tor / Datacenter IP Flag `[V2]`**
  - Checks Cloudflare request metadata (`cf-ipcountry`, ASN/datacenter flags) to detect AWS/DigitalOcean/hetzner bot servers trying to mass-create accounts.

---

## 4. AI Token & Cost Shield (`POST /v1/check-budget` & `POST /v1/report-usage`) `[V1 -> V2]`

- **4.1 Per-User Dollar Cap `[V1]`**
  - Developer passes `{ userId, plan: "free", estimatedInputTokens, model }`.
  - BurnGuard checks the user's rolling daily & monthly spend in USD against the project's cap (e.g., Free = `$0.15/month`, Pro = `$5.00/month`).
  - Returns `{ allowed: true/false, spentUsd, limitUsd, remainingUsd }`.

- **4.2 Built-In Model Cost Table `[V1]`**
  - Up-to-date pricing map for popular models (`gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `claude-sonnet`, `claude-haiku`, `gemini-2.5-flash`, `gemini-2.5-pro`, `llama-3.3-70b`, etc.).
  - Automatically converts `inputTokens + outputTokens` into exact USD cost so the founder never writes pricing math.

- **4.3 Token & Request Burst Rate Limiter `[V1]`**
  - Dual sliding-window limit in Cloudflare KV/Durable Objects:
    - Request cap (e.g., max `15` AI calls per minute per user).
    - Payload size cap (e.g., reject prompts larger than `32,000` characters so nobody dumps a 1MB file into an expensive model).

- **4.4 Runaway Loop Detector `[V2]`**
  - Hashes the last prompt per `userId`. If the exact same prompt is sent 5+ times within 60 seconds (classic broken `useEffect` or agent retry loop), automatically trips a short circuit-breaker and alerts the founder.

- **4.5 Hard Global Project Kill-Switch & Daily Safety Ceiling `[V1]`**
  - Founder sets a global ceiling (e.g., *"If total app spend hits `$25/day`, pause all free-tier AI requests automatically"*).
  - Manual **"Emergency Freeze Free Tier"** toggle button right at the top of the dashboard.

---

## 5. Zero-Code Proxy / LLM Gateway Mode `[V2 -> V3]`

- **5.1 Drop-In `baseURL` Proxy `[V2]`**
  - Instead of calling OpenAI/Anthropic directly and calling `reportUsage()` manually, the developer swaps just one line in their OpenAI/Vercel AI SDK config:
    `baseURL: "https://edge.burnguard.dev/v1/proxy/openai"` + header `x-bg-user-id: user_123`.
  - BurnGuard's Cloudflare Worker checks the budget, forwards the request to OpenAI/Anthropic, reads the exact token counts from the response (including streaming SSE), updates the user's USD spend automatically, and passes the stream back with minimal latency.

- **5.2 Secret & PII Leak Guard on Proxy `[V3]`**
  - Scans outgoing LLM responses / inputs for accidental API keys (`sk-...`, `AKIA...`) or sensitive patterns before returning to the user.

---

## 6. Developer SDK & Integrations `[V1 -> V3]`

- **6.1 Official JS/TS Package (`npm i burnguard`) `[V1]`**
  - Zero-dependency lightweight TypeScript package (`< 5KB` gzipped), works in Node.js, Next.js Edge/Node, Cloudflare Workers, Bun, and Deno.
  - Methods: `bg.checkSignup(...)`, `bg.checkBudget(...)`, `bg.reportUsage(...)`.
  - **Fail-open option (`failOpen: true` by default):** If BurnGuard ever times out (`> 1.5s`), it logs the error to Sentry and returns `{ allowed: true }` so the customer's app never goes down because of us.

- **6.2 Next.js Helper Middleware `[V2]`**
  - Pre-built wrapper for Next.js Route Handlers (`withBurnGuard(handler, { maxCostUsd: 0.10 })`) that extracts IP, user ID, and body automatically.

- **6.3 Remote MCP Server (`https://burnguard.dev/mcp`) `[V3]`**
  - Lets developers ask Claude Code or Cursor inside their editor:
    - *"Show me blocked sign-ups in the last 24 hours."*
    - *"How much money did BurnGuard save on my SaaS this week?"*
    - *"Raise the free-tier cap on Project X to `$0.25`."*

---

## 7. Dashboard, Analytics & Alerts `[V1 -> V2]`

- **7.1 Overview Metrics Cards `[V1]`**
  - **Estimated Money Saved (`$`)**: Calculated from blocked fake trials (`blocked_signups * project_trial_value_usd`) + stopped token loops/overages.
  - **Fake Sign-Ups Blocked** (24h / 7d / 30d).
  - **AI Requests Allowed vs. Blocked**.
  - **Edge Check Latency (p50 / p95 ms)**.

- **7.2 Live Event Feed & Inspector `[V1]`**
  - Searchable, filterable table of recent checks: `Timestamp | Type (Signup/Budget) | User/Email (masked/hashed option) | Verdict | Reason | Latency | Est. Saved`.
  - Click any row to see the exact breakdown (e.g., *"Blocked because `john.d+4@gmail.com` matched existing canonical account `johnd@gmail.com`"*).

- **7.3 Simple Rule Builder UI `[V1 -> V2]`**
  - Clean switches & numeric inputs per project:
    - Toggle: Block Disposable Emails (`On/Off`)
    - Toggle: Normalize Gmail/Outlook Aliases (`On/Off`)
    - Toggle: Block Invalid MX Domains (`On/Off`)
    - Number: Max Signups per IP (24h)
    - Number: Free User Monthly USD Cap (`$0.15`)
    - Number: Pro User Monthly USD Cap (`$5.00`)
    - `[V2]` Manual Blocklist / Allowlist (add specific emails, domains, IPs, or `userIds`).

- **7.4 Instant Spike Alerts `[V2]`**
  - Send webhook / Telegram / Slack / Email alert when:
    - A project reaches 80% of its daily safety ceiling.
    - More than `X` fake sign-ups are blocked in 10 minutes (attack in progress).
    - The customer reaches 80% of their BurnGuard monthly check quota.

---

## 8. Billing, Quotas & Founder Admin `[V1]`

- **8.1 Dodo Payments Integration `[V1]`**
  - Hosted checkout links for Pro (`$19/mo`), Scale (`$49/mo`), and Founding Pass (`$49` one-time).
  - Webhook handler (`/api/webhooks/dodo`) verifies signature, updates user's plan & monthly check quota in database, and syncs quota limit to Cloudflare KV immediately.
  - Customer billing portal link for plan changes/cancellations.

- **8.2 Monthly Usage Metering `[V1]`**
  - Tracks total checks used this month per account (`1,420 / 2,500 checks`).
  - Soft-warns at 80% usage; enforces limit cleanly (or allows grace buffer of 10% so paying/free apps don't abruptly break without notice).

- **8.3 Internal Founder Admin Panel `[V1]`**
  - Simple private route (`/admin`) showing total users, active projects sending live traffic, MRR/revenue summary, and top error logs (backed by PostHog + Sentry).
