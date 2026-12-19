"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { AlertTriangle, Check, CheckCircle2, Copy, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface OverviewActionsProps {
  projectId: string;
  projectName: string;
  initialFreeze: boolean;
  workerUrl: string;
}

export function OverviewActions({
  projectId,
  projectName,
  initialFreeze,
  workerUrl,
}: OverviewActionsProps) {
  const router = useRouter();
  const [freeze, setFreeze] = useState(initialFreeze);
  const [toggling, setToggling] = useState(false);
  const [freezeMsg, setFreezeMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [testEmail, setTestEmail] = useState("bot.trial+1@gmail.com");
  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [testResponse, setTestResponse] = useState<Record<string, unknown> | null>(null);

  const quickSnippet = `const res = await fetch("${workerUrl}/v1/check-signup", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.PETAL_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email, ip }),
});
const check = await res.json();
if (!check.allowed) return Response.json({ error: check.reason }, { status: 403 });`;

  async function handleFreezeToggle(nextValue: boolean) {
    setToggling(true);
    setFreezeMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/rules`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emergencyFreezeFreeTier: nextValue }),
      });
      if (res.ok) {
        setFreeze(nextValue);
        setFreezeMsg(
          nextValue ? "Free-tier AI requests paused." : "Free-tier AI requests resumed.",
        );
        try {
          if (posthog.__loaded) {
            posthog.capture("emergency_freeze_toggled", {
              projectId,
              enabled: nextValue,
            });
          }
        } catch {
          // Ignore analytics errors
        }
        router.refresh();
      }
    } finally {
      setToggling(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(quickSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  }

  async function handleRunTest(e: React.FormEvent) {
    e.preventDefault();
    setTesting(true);
    setTestError(null);
    setTestResponse(null);

    try {
      const res = await fetch("/api/test-edge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, email: testEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTestError(data.error || "Check failed. Please try again.");
      } else {
        setTestResponse(data);
        router.refresh();
      }
    } catch {
      setTestError("Network error. Please try again.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div
        className={
          freeze
            ? "flex flex-col items-start justify-between gap-4 rounded-xl border border-red-500/40 bg-red-950/20 p-5 sm:flex-row sm:items-center"
            : "flex flex-col items-start justify-between gap-4 rounded-xl bg-card p-5 sm:flex-row sm:items-center"
        }
      >
        <div className="flex items-start gap-3">
          <ShieldAlert
            className={freeze ? "mt-0.5 size-5 text-red-400" : "mt-0.5 size-5 text-zinc-400"}
          />
          <div className="space-y-1">
            <h2 className="text-sm font-medium text-white">
              Pause free-tier AI requests ({projectName})
            </h2>
            <p className="text-xs text-zinc-400">
              Stops free users from calling AI routes right away without redeploying your app.
            </p>
            {freezeMsg && (
              <p className="text-primary flex items-center gap-1.5 pt-1 text-xs font-medium">
                <CheckCircle2 className="size-3.5" />
                {freezeMsg}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">{freeze ? "Paused" : "Active"}</span>
          <Switch
            checked={freeze}
            disabled={toggling}
            onCheckedChange={(checked) => void handleFreezeToggle(checked)}
            aria-label="Pause free-tier AI requests"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-xl bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-white">Quickstart</h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Add this call to your sign-up route after creating an API key.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopy()}
              className="h-8 shrink-0 gap-1.5 border-white/12 bg-background text-xs hover:bg-card-hover"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-white/8 bg-sidebar p-4 font-mono text-xs leading-relaxed text-zinc-200">
            <code>{quickSnippet}</code>
          </pre>
        </div>

        <div className="flex flex-col gap-4 rounded-xl bg-card p-5">
          <div>
            <h2 className="text-base font-medium text-white">Send a test check</h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Paste a project key from API Keys to verify it works and log an event here.
            </p>
          </div>

          <form onSubmit={handleRunTest} className="space-y-2.5">
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste bg_live_... or bg_test_... key"
              className="h-10 border-white/12 bg-sidebar font-mono text-xs"
            />
            <div className="flex gap-2">
              <Input
                type="text"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@mailinator.com"
                className="h-10 border-white/12 bg-sidebar font-mono text-xs"
              />
              <Button
                type="submit"
                disabled={testing}
                className="bg-primary text-primary-foreground h-10 shrink-0 px-4 text-xs font-semibold hover:bg-primary/90"
              >
                {testing ? <Loader2 className="size-4 animate-spin" /> : "Run check"}
              </Button>
            </div>
          </form>

          {testError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
              <AlertTriangle className="size-4 shrink-0" />
              <span>{testError}</span>
            </div>
          )}

          {testResponse && (
            <div className="space-y-1.5">
              <p className="text-primary text-xs font-medium">Test check completed.</p>
              <pre className="max-h-36 overflow-auto rounded-lg border border-white/8 bg-sidebar p-3 font-mono text-[11px] text-zinc-200">
                {JSON.stringify(testResponse, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
