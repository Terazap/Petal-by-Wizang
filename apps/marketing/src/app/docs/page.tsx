import { CodeQuickstart } from "@/components/code-quickstart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WORKER_URL } from "@/lib/config";

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-16 sm:px-6 sm:py-20">
      <div className="space-y-4">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-xs tracking-wider uppercase"
        >
          5-Minute Quickstart
        </Badge>

        <h1 className="text-4xl font-bold tracking-tight text-white">
          <span className="text-primary">Petal</span> API Docs
        </h1>
        <p className="text-lg text-zinc-400">
          Three fast edge endpoints. Every request authenticates with your project key in the{" "}
          <code className="font-mono text-white">Authorization</code> header.
        </p>
      </div>

      <Card className="rounded-none border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="text-base text-white">Base URL &amp; Authentication</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <div className="text-zinc-400">Edge Base URL</div>
            <code className="mt-1 block rounded-none border border-white/10 bg-black/60 px-3 py-2 font-mono text-zinc-100">
              {WORKER_URL}
            </code>
          </div>
          <div>
            <div className="text-zinc-400">Header</div>
            <code className="mt-1 block rounded-none border border-white/10 bg-black/60 px-3 py-2 font-mono text-zinc-100">
              Authorization: Bearer bg_live_your_key
            </code>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-white">Code Examples</h2>
        <CodeQuickstart />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-white">Endpoints</h2>

        <Card className="rounded-none border-white/10 bg-[#141418]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-base text-white">
              <Badge className="bg-primary text-primary-foreground rounded-none">POST</Badge> /v1/check-signup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Checks throwaway email domains, Gmail/Outlook alias tricks, MX DNS validity, and IP
              24h velocity.
            </p>
            <pre className="overflow-x-auto rounded-none border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
{`// Request
{ "email": "john.doe+trial2@gmail.com", "ip": "1.2.3.4" }

// Response
{
  "allowed": false,
  "reason": "duplicate_alias",
  "canonicalEmail": "johndoe@gmail.com",
  "domain": "gmail.com",
  "checks": {
    "disposable": false,
    "mxValid": true,
    "duplicateAlias": true,
    "ipLimited": false
  },
  "latencyMs": 14
}`}
            </pre>
          </CardContent>
        </Card>

        <Card className="rounded-none border-white/10 bg-[#141418]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-base text-white">
              <Badge className="bg-primary text-primary-foreground rounded-none">POST</Badge> /v1/check-budget
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Call before invoking OpenAI, Claude, Gemini, or Groq. Checks rolling monthly USD
              spend, per-minute burst limit, prompt character limit, and emergency freeze status.
            </p>
            <pre className="overflow-x-auto rounded-none border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
{`// Request
{
  "userId": "user_123",
  "plan": "free",
  "model": "gpt-4o-mini",
  "estimatedInputTokens": 800,
  "estimatedOutputTokens": 400,
  "promptChars": 3200
}

// Response
{
  "allowed": true,
  "reason": "ok",
  "spentUsd": 0.02,
  "estimatedCostUsd": 0.00036,
  "limitUsd": 0.15,
  "remainingUsd": 0.13,
  "requestsThisMinute": 1,
  "latencyMs": 8
}`}
            </pre>
          </CardContent>
        </Card>

        <Card className="rounded-none border-white/10 bg-[#141418]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-base text-white">
              <Badge className="bg-primary text-primary-foreground rounded-none">POST</Badge> /v1/report-usage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Call after receiving your LLM response to record exact input/output tokens against the
              user&apos;s rolling USD balance.
            </p>
            <pre className="overflow-x-auto rounded-none border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
{`// Request
{
  "userId": "user_123",
  "model": "gpt-4o-mini",
  "inputTokens": 1200,
  "outputTokens": 800
}

// Response (202 Accepted)
{
  "recorded": true,
  "costUsd": 0.00066,
  "totalSpentUsd": 0.02066,
  "latencyMs": 6
}`}
            </pre>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
