"use client";

import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import Button1 from "@/components/button-1";
import Button15 from "@/components/button-15";
import Pagination11 from "@/components/pagination-11";
import { APP_URL, WORKER_URL } from "@/lib/config";

const SIGNUP_CODE = `const res = await fetch("${WORKER_URL}/v1/check-signup", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.PETAL_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email, ip }),
});
const check = await res.json();
if (!check.allowed) return Response.json({ error: "Use your main email." }, { status: 403 });`;

const BUDGET_CODE = `const budget = await fetch("${WORKER_URL}/v1/check-budget", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.PETAL_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ userId: user.id, plan: "free", model: "gpt-4o-mini", promptChars: prompt.length }),
}).then((r) => r.json());

if (!budget.allowed) return Response.json({ error: "Free limit reached" }, { status: 429 });`;

function Snippet({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
      <div className="flex justify-end border-b border-white/10 px-3 py-2">
        <Button1
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleCopy()}
          className="h-7 gap-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy snippet"}
        </Button1>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-100 sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function SetupStepper() {
  const [step, setStep] = useState(1);

  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-4xl scroll-mt-24 space-y-6 px-4 py-16 sm:px-6"
    >
      <div className="space-y-2 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          How it works
        </h2>
        <p className="text-sm text-zinc-400 sm:text-base">
          Three short steps to stop repeat trials and runaway AI spend.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#141418] p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-xs text-zinc-400">01 / Create a project</p>
              <h3 className="text-xl font-semibold text-white">
                Copy your API base URL and create a key
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400">
                Sign up, make a project, and paste your key into your server environment as{" "}
                <code className="font-mono text-zinc-200">PETAL_API_KEY</code>. Your AI provider
                keys stay on your own server.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400">API base URL</label>
              <Button15 url={WORKER_URL} copyLabel="Copy API base URL" />
            </div>

            <Button1 asChild className="h-10 rounded-lg px-5">
              <a href={`${APP_URL}/sign-up`}>
                Create free account
                <ArrowRight className="ml-1.5 size-4" />
              </a>
            </Button1>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="font-mono text-xs text-zinc-400">02 / Check sign-ups</p>
              <h3 className="text-xl font-semibold text-white">
                Check the email before you grant free credits
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400">
                Send the email and IP from your sign-up route. Petal flags throwaway inboxes,
                reused Gmail aliases, and domains without a working mail server.
              </p>
            </div>
            <Snippet code={SIGNUP_CODE} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="font-mono text-xs text-zinc-400">03 / Cap AI usage</p>
              <h3 className="text-xl font-semibold text-white">
                Check the user&apos;s monthly limit before calling your model
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400">
                Stop a free user from draining your OpenAI, Claude, Gemini, or Groq balance when
                a script loops or pastes giant prompts.
              </p>
            </div>
            <Snippet code={BUDGET_CODE} />
          </div>
        )}
      </div>

      <Pagination11
        currentStep={step}
        totalSteps={3}
        onStepChange={setStep}
        prevText="Previous"
        nextText="Next Step"
      />
    </section>
  );
}
