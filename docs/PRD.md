# Product Requirements Document (PRD)
**Working Name:** BurnGuard *(you can rename this anytime before launch)*  
**Owner:** Solo Founder (with AI co-builder)  
**Target Timeline:** 14 days to first live version · 60–90 days to first `$1,200–$1,500` in revenue  

---

## 1. The Problem (In Plain Words)

Whenever a developer or small company launches an AI app or SaaS tool with a free trial, two expensive things happen almost immediately:

1. **People abuse free trials with fake accounts.**  
   Instead of paying `$19/month`, people open 10 free accounts using throwaway email sites (`mailinator`, `10minutemail`, etc.) or Gmail dot/plus tricks (`alex+1@gmail.com`, `a.lex@gmail.com`). Every time they make a new account, they get fresh free AI credits.

2. **Bots or bugs drain OpenAI / Anthropic / Gemini keys.**  
   Normal rate limiters only count *how many clicks or API calls* someone makes (for example, 10 requests per minute). They do **not** track *how much money* those requests cost. One user running a script—or a bug stuck in a loop inside a chat endpoint—can quietly burn `$200–$500` on an LLM API bill overnight.

Right now, fixing this is annoying. A founder has to stitch together 4 or 5 separate tools: a disposable-email list, custom code to clean Gmail addresses, Redis for rate limits, Turnstile or CAPTCHAs, and custom math to guess OpenAI/Claude token costs. Most solo founders don't bother until after they lose money.

---

## 2. What We Are Building

**BurnGuard is a simple shield that sits in front of your app's sign-up and AI endpoints.**

With a few lines of code, it does two jobs before a request ever touches your database or your LLM API key:
1. **At sign-up:** Checks if the email is from a throwaway provider, checks if the person already signed up using a Gmail/Outlook dot or `+` trick, checks if the same IP or browser has already created too many free accounts, and says **Allow** or **Block**.
2. **Before every AI call:** Checks if this user or free-trial account has hit their daily or monthly **dollar/token cap** (for example, *"stop any free user after `$0.15` of AI usage"*), stops runaway loops, and tells your app **Allow** or **Stop (Limit Reached)**.

Inside a clean dashboard, the founder sees:
- Every blocked fake sign-up and stopped token loop in real time.
- A clear number at the top: **Estimated Money Saved This Month** (for example, *"47 fake sign-ups blocked · ~$84.50 saved"*).
- Simple toggles to turn rules on/off without pushing new code.

---

## 3. Who This Is For (Target Buyers)

### Primary Buyer (Months 1–3)
- **Indie hackers & solo founders** launching AI wrappers, AI SaaS apps, and dev tools on Next.js / Vercel / Supabase / Cloudflare.
- **Why they buy fast:** They are about to launch on Product Hunt, Reddit, or X, or they just got hit with a surprise `$100+` OpenAI/Gemini bill and want a 5-minute fix.

### Secondary Buyer (Months 3–9)
- **Small AI startups (2–20 people) and AI agencies** building client chatbots, voice bots, and internal AI tools where one client or anonymous visitor could run up a big bill.

### Who This Is NOT For (Do Not Chase Yet)
- Big banks or Fortune 500 security teams (they take 6–12 months to buy and demand long compliance audits).
- Static websites or blogs with no user accounts and no AI costs.

---

## 4. Why Someone Pays Us Instead of Building It Themselves

1. **Speed:** Installing BurnGuard takes 5 minutes instead of spending 3 days hunting down 50,000 disposable domains, setting up Redis, and writing token-cost math for 20 different AI models.
2. **Money protection, not just request counting:** Standard Cloudflare/Upstash limits count *requests*. BurnGuard counts **estimated dollars and tokens** per model and per trial user.
3. **Clear proof of ROI:** If a founder pays `$19/month` and the dashboard shows BurnGuard saved them `$70` in wasted OpenAI credits and blocked 35 fake accounts this month, canceling feels like losing money.

---

## 5. Product Scope by Phase (From Day 14 to Month 6+)

We will **not** try to build the Month-6 version in Week 1. We build in three clear stages.

### Stage 1: Launch Version (Days 1–14) — *"Ship, Charge, Prove People Want It"*
- Account sign-up/login + Project creation + API key (`bg_live_...`).
- **Endpoint 1 (`checkSignup`):** Throwaway email check + Gmail/Outlook alias normalization + IP/device count limit.
- **Endpoint 2 (`checkBudget` + `reportUsage`):** Check and enforce a dollar/token cap per user before calling OpenAI/Anthropic/Gemini/Groq.
- **TypeScript / JS SDK (`npm i burnguard`)** + copy-paste `fetch` examples.
- **Dashboard:** Overview with "Blocked Requests", "Fake Accounts Stopped", "Estimated Dollars Saved", live event log, and simple rule toggles.
- **Public Free Test Tool on Homepage:** Anyone visiting our site can paste an email (like `j.doe+spam@gmail.com` or `test@mailinator.com`) and test our check live without signing up.
- **Payments:** Dodo Payments checkout live on Day 1 (Free tier + `$19/mo` Pro + `$49` Founding Lifetime Deal).

### Stage 2: Growth Version (Months 2–3) — *"Make It Hard to Leave"*
- **Cloudflare Proxy Mode (Zero-Code Option):** Instead of adding an SDK in code, a founder points `api.theirapp.com` or an LLM base URL through BurnGuard's Cloudflare Worker URL.
- **Prompt & Loop Protection:** Catch identical repeated prompts (stuck `while` loops), oversized payloads (someone pasting a 500KB book into a chat box), and basic secret/API-key leaks in outputs.
- **Alerts:** Instant Telegram / Slack / Email ping when a spike happens (*"Alert: IP 182.xx tried 12 fake sign-ups in 3 minutes — all blocked"*).
- **Custom Rules UI:** Block/allow specific countries, whitelist VIP users, set custom dollar caps per plan (`free` = `$0.10`, `pro` = `$10.00`).
- **Auto-updating Disposable Domain Sync:** Daily Cloudflare Cron job pulling fresh throwaway email lists automatically.

### Stage 3: Mature Version (Months 4–6+) — *"Full Cost & Abuse Control Plane"*
- **Drop-in LLM Gateway Wrapper:** Works with OpenAI SDK / Vercel AI SDK via `baseURL` swap—automatically counts real prompt + completion tokens from the LLM response so the developer never has to call `reportUsage()` manually.
- **Device & Browser Fingerprinting Script:** Lightweight optional `<script>` tag that catches users switching VPN IPs or clearing cookies to farm trials.
- **Remote MCP Server for Developers:** Founders can ask Claude Code or Cursor *"How much did BurnGuard save me this week?"* or *"Ban user X."*
- **Team Seats & Multi-Project Support:** Agencies managing 5–20 client AI apps under one billing account.
- **Trust & Compliance Logs:** Exportable CSV audit logs and webhook notifications to the customer's own backend when a user is flagged or blocked.

---

## 6. Core User Flows (Step-by-Step)

### Flow A: First-Time Developer Setup (Goal: Under 5 Minutes)
1. Founder lands on BurnGuard homepage and tests the live email/abuse checker right on the page.
2. Clicks **"Get Free API Key"**, signs up in 10 seconds, creates a project (e.g. *"My AI Writer"*), and copies `bg_live_...`.
3. Copies a 6-line Next.js snippet into their `/api/signup` and `/api/chat` route.
4. Sends 1 test request from localhost (e.g. `test+1@gmail.com`).
5. Sees the blocked event appear live on their BurnGuard dashboard within 1 second.

### Flow B: Stopping a Fake Sign-Up at Runtime
1. A visitor enters `mohit.rai+trial5@gmail.com` on the customer's app.
2. Customer's backend calls `burnguard.checkSignup({ email, ip, userAgent })`.
3. BurnGuard's Cloudflare Worker:
   - Normalizes email to `mohitrai@gmail.com`.
   - Checks if domain is in the 50,000+ throwaway email list in KV.
   - Checks if `mohitrai@gmail.com` or that IP already created `>= 1` free account in the last 30 days.
4. Returns `{ allowed: false, reason: "duplicate_alias", riskScore: 95 }` in `< 20ms`.
5. Customer's app shows *"Please use your primary email or upgrade"* instead of giving away free AI credits.

### Flow C: Stopping an LLM Key Drain at Runtime
1. A user on the customer's free plan hits `/api/chat`.
2. Customer's backend calls `burnguard.checkBudget({ userId, model: "gpt-4o-mini", maxCostUsd: 0.25 })`.
3. BurnGuard checks the user's rolling spend in Cloudflare KV.
4. If under `$0.25` and not stuck in a rapid loop, returns `{ allowed: true, remainingUsd: 0.19 }`.
5. Customer calls OpenAI/Claude, then sends `burnguard.reportUsage({ userId, model, inputTokens, outputTokens })` (non-blocking).
6. If the user crosses `$0.25`, BurnGuard returns `{ allowed: false, reason: "budget_exceeded" }`—saving the customer's OpenAI wallet.

---

## 7. Pricing & Business Math (60–90 Day Goal: `$1,200–$1,500+`)

| Plan | Price | Limits | Why It Exists |
| :--- | :--- | :--- | :--- |
| **Free** | `$0/mo` | `2,500` checks/month · 1 project | Lets any dev try it with zero friction |
| **Pro** | `$19/mo` | `50,000` checks/month · 5 projects · Telegram/Slack alerts | Steady recurring income |
| **Scale** | `$49/mo` | `250,000` checks/month · Unlimited projects · Custom rules | Growing startups |
| **Founding Pass** *(Limited to first 25 buyers)* | **`$49` one-time** | Pro limits for 12 months (or lifetime on 1 project) | Fast upfront cash to fund bills & MacBook |
| **Done-For-You Setup** | **`$299` one-time** | We wire BurnGuard + rate limits into their Next.js app in 48h | High-ticket shortcut if 2–3 founders want help |

**Simple Math to Hit Your Goal in 60–90 Days:**
- **Path A (Pure Product):** `25 Founding Passes ($49) = $1,225` + `10 Pro users ($19/mo) = $190/mo`.
- **Path B (Hybrid):** `15 Founding Passes ($735)` + `2 Setup Clients ($598)` = **`$1,333`**.

---

## 8. Non-Goals (What We Explicitly Refuse to Build Early)
- **Do not** build a full payment processor (let Dodo handle our payments; let customers keep their own Stripe/Dodo).
- **Do not** build custom AI models for fraud detection—fast deterministic rules + KV counters beat slow, expensive ML models at the edge.
- **Do not** support 10 programming languages on Day 1—TypeScript/JavaScript + plain HTTP `curl` covers 90% of indie/AI founders.
- **Do not** build mobile apps or dark/light theme builders. Keep one clean interface.

---

## 9. How We Measure If It Works (Success & Kill Criteria)

After launching publicly on Day 14 and running distribution for 30 days (until Day 45):
- **Green light (Keep pushing & build Stage 2):** At least **150+ sign-ups**, **20+ apps sending live traffic**, and **`$300+` in real sales** (or 10+ paying users).
- **Yellow light (Fix messaging/onboarding):** Lots of traffic and free tests, zero paid conversions → talk to 10 free users to find why they didn't pay (`$19` too high? missing a rule? broken SDK?).
- **Red light (Stop or pivot):** Even after posting on LinkedIn, Reddit (`r/nextjs`, `r/SaaS`), X, and DMing 50 launching AI founders, nobody even installs the free SDK → people don't care enough about the problem, so archive cleanly and move on with zero regret.
