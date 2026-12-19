"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Check, Copy } from "lucide-react";
import Button1 from "@/components/button-1";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WORKER_URL } from "@/lib/config";

const NEXTJS_SNIPPET = `// app/api/signup/route.ts
export async function POST(req: Request) {
  const { email } = await req.json();
  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  const check = await fetch("${WORKER_URL}/v1/check-signup", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.PETAL_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, ip }),
  }).then((r) => r.json());

  if (!check.allowed) {
    return Response.json({ error: "Please use your primary email." }, { status: 403 });
  }

  // Safe to create the user and grant free trial credits
  return Response.json({ ok: true, canonicalEmail: check.canonicalEmail });
}`;

const BUDGET_SNIPPET = `// app/api/chat/route.ts
const budget = await fetch("${WORKER_URL}/v1/check-budget", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.PETAL_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    userId: user.id,
    plan: "free",
    model: "gpt-4o-mini",
    promptChars: prompt.length,
  }),
}).then((r) => r.json());

if (!budget.allowed) {
  return Response.json({ error: "Free limit reached", reason: budget.reason }, { status: 429 });
}`;

const CURL_SNIPPET = `curl -X POST ${WORKER_URL}/v1/check-signup \\
  -H "Authorization: Bearer bg_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "alex.smith+free2@gmail.com", "ip": "1.2.3.4"}'`;

function CopyBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (posthog.__loaded) {
        posthog.capture("quickstart_copied", { tab: label });
      }
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-zinc-400">
        <span className="font-mono">{label}</span>
        <Button1
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleCopy()}
          className="h-7 gap-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button1>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function CodeQuickstart() {
  return (
    <Tabs defaultValue="signup" className="w-full">
      <TabsList>
        <TabsTrigger value="signup">Sign-up check</TabsTrigger>
        <TabsTrigger value="budget">AI spend cap</TabsTrigger>
        <TabsTrigger value="curl">cURL</TabsTrigger>
      </TabsList>

      <TabsContent value="signup">
        <CopyBlock code={NEXTJS_SNIPPET} label="POST /v1/check-signup" />
      </TabsContent>
      <TabsContent value="budget">
        <CopyBlock code={BUDGET_SNIPPET} label="POST /v1/check-budget" />
      </TabsContent>
      <TabsContent value="curl">
        <CopyBlock code={CURL_SNIPPET} label="Terminal cURL" />
      </TabsContent>
    </Tabs>
  );
}
