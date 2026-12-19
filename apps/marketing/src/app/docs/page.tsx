import Button15 from "@/components/button-15";
import { CodeQuickstart } from "@/components/code-quickstart";
import { SetupStepper } from "@/components/setup-stepper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WORKER_URL } from "@/lib/config";

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-16 sm:px-6 sm:py-20">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight text-white">Petal API docs</h1>
        <p className="text-base text-zinc-400 sm:text-lg">
          Three simple endpoints. Send your project API key in the{" "}
          <code className="font-mono text-zinc-100">Authorization</code> header.
        </p>
      </div>

      <Card className="rounded-2xl border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-white">
            Base URL and authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-zinc-400">API base URL</div>
            <Button15 url={WORKER_URL} copyLabel="Copy API base URL" />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-zinc-400">Header</div>
            <code className="block rounded-lg border border-white/10 bg-black/50 px-3 py-2.5 font-mono text-zinc-100">
              Authorization: Bearer bg_live_your_key
            </code>
          </div>
        </CardContent>
      </Card>

      <SetupStepper />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Code examples</h2>
        <CodeQuickstart />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-white">Endpoints</h2>

        <Card id="check-signup" className="scroll-mt-24 rounded-2xl border-white/10 bg-[#141418]">
          <CardHeader className="space-y-3">
            <CardTitle className="flex items-center gap-2.5 font-mono text-base text-white">
              <span className="text-primary text-xs font-semibold tracking-wider">POST</span>
              <span>/v1/check-signup</span>
            </CardTitle>
            <Button15
              url={`${WORKER_URL}/v1/check-signup`}
              copyLabel="Copy sign-up endpoint URL"
            />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Checks throwaway email domains, Gmail and Outlook alias tricks, mail server (MX)
              records, and 24-hour IP limits.
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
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

        <Card id="check-budget" className="scroll-mt-24 rounded-2xl border-white/10 bg-[#141418]">
          <CardHeader className="space-y-3">
            <CardTitle className="flex items-center gap-2.5 font-mono text-base text-white">
              <span className="text-primary text-xs font-semibold tracking-wider">POST</span>
              <span>/v1/check-budget</span>
            </CardTitle>
            <Button15
              url={`${WORKER_URL}/v1/check-budget`}
              copyLabel="Copy spend cap endpoint URL"
            />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Call before invoking OpenAI, Claude, Gemini, or Groq. Checks monthly spend per user,
              per-minute request limits, prompt length, and whether free-tier traffic is paused.
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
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

        <Card id="report-usage" className="scroll-mt-24 rounded-2xl border-white/10 bg-[#141418]">
          <CardHeader className="space-y-3">
            <CardTitle className="flex items-center gap-2.5 font-mono text-base text-white">
              <span className="text-primary text-xs font-semibold tracking-wider">POST</span>
              <span>/v1/report-usage</span>
            </CardTitle>
            <Button15
              url={`${WORKER_URL}/v1/report-usage`}
              copyLabel="Copy usage reporting endpoint URL"
            />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-zinc-400">
              Call after receiving your model response to record actual input and output tokens
              against the user&apos;s monthly balance.
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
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
