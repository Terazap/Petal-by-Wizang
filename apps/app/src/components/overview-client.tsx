"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { AlertTriangle, Check, Copy, Loader2, ShieldAlert, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
const shield = await res.json();
if (!shield.allowed) return Response.json({ error: shield.reason }, { status: 403 });`;

  async function handleFreezeToggle(nextValue: boolean) {
    setToggling(true);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/rules`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emergencyFreezeFreeTier: nextValue }),
      });
      if (res.ok) {
        setFreeze(nextValue);
        try {
          posthog.capture("emergency_freeze_toggled", {
            projectId,
            enabled: nextValue,
          });
        } catch {
          // Ignore
        }
        router.refresh();
      }
    } finally {
      setToggling(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(quickSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleRunEdgeTest(e: React.FormEvent) {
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
        setTestError(data.error || "Edge check failed.");
      } else {
        setTestResponse(data);
        router.refresh();
      }
    } catch {
      setTestError("Network error sending test event.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card
        className={
          freeze
            ? "border-red-500/50 bg-red-950/20"
            : "border-white/10 bg-[#141418]"
        }
      >
        <CardContent className="flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className={
                freeze ? "mt-0.5 size-5 text-red-400" : "mt-0.5 size-5 text-zinc-400"
              }
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Free Tier Emergency Freeze ({projectName})
                </h2>
                {freeze && <Badge variant="destructive">ACTIVE</Badge>}
              </div>
              <p className="text-xs text-zinc-400">
                Instantly pause all free-tier AI `/v1/check-budget` requests at the Cloudflare edge without redeploying code.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-zinc-400">
              {freeze ? "Paused" : "Running"}
            </span>
            <Switch
              checked={freeze}
              disabled={toggling}
              onCheckedChange={(checked) => void handleFreezeToggle(checked)}
              aria-label="Toggle Free Tier Emergency Freeze"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-[#141418]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base text-white">Quickstart Snippet</CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                Drop into your Next.js sign-up route after creating an API key.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopy()}
              className="h-8 gap-1.5 border-white/15 bg-white/5 text-xs"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/70 p-4 font-mono text-xs leading-relaxed text-zinc-200">
              <code>{quickSnippet}</code>
            </pre>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-[#141418]">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-white">
              <Zap className="text-primary size-4" /> Send Live Test Event
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Paste a key from API Keys and trigger a real Worker log into this workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={handleRunEdgeTest} className="space-y-2.5">
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste bg_live_... or bg_test_... key"
                className="border-white/15 bg-black/50 font-mono text-xs"
              />
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@mailinator.com"
                  className="border-white/15 bg-black/50 font-mono text-xs"
                />
                <Button
                  type="submit"
                  disabled={testing}
                  className="bg-primary text-primary-foreground shrink-0 text-xs font-semibold"
                >
                  {testing ? <Loader2 className="size-4 animate-spin" /> : "Send Check"}
                </Button>
              </div>
            </form>

            {testError && (
              <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
                <AlertTriangle className="size-4 shrink-0" />
                <span>{testError}</span>
              </div>
            )}

            {testResponse && (
              <pre className="max-h-36 overflow-auto rounded-md border border-white/10 bg-black/70 p-2.5 font-mono text-[11px] text-zinc-200">
                {JSON.stringify(testResponse, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
