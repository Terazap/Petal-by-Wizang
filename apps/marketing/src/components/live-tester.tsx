"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface DemoCheckResult {
  allowed: boolean;
  reason: string;
  canonicalEmail: string;
  domain: string;
  checks: {
    disposable: boolean;
    mxValid: boolean;
    duplicateAlias: boolean;
    ipLimited: boolean;
  };
  latencyMs: number;
  roundTripMs?: number;
}

const PRESETS = [
  { label: "Gmail +alias & dots", email: "john.doe+trial5@gmail.com" },
  { label: "Throwaway inbox", email: "fake@mailinator.com" },
  { label: "Fake domain", email: "bot@notarealdomain123.invalid" },
  { label: "Valid company email", email: "founder@stripe.com" },
];

const REASON_LABELS: Record<string, string> = {
  ok: "Clean email — safe to grant free trial",
  disposable_email: "Blocked: Throwaway email domain",
  invalid_mx: "Blocked: Domain has no valid MX mail server",
  invalid_email: "Blocked: Invalid email syntax",
  duplicate_alias: "Blocked: Matches an existing canonical account",
  ip_limit_exceeded: "Blocked: Too many sign-ups from this IP",
};

export function LiveTester() {
  const [email, setEmail] = useState("john.doe+trial5@gmail.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoCheckResult | null>(null);

  async function runCheck(targetEmail: string) {
    const trimmed = targetEmail.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      posthog.capture("demo_check_submitted", { domain: trimmed.split("@")[1] || "invalid" });
    } catch {
      // Ignore analytics errors
    }

    try {
      const res = await fetch("/api/demo-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Check failed.");
        setResult(null);
      } else {
        setResult(data as DemoCheckResult);
      }
    } catch {
      setError("Network error reaching edge checker.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runCheck(email);
  }

  const normalizedChanged =
    result && result.canonicalEmail && result.canonicalEmail !== email.trim().toLowerCase();

  return (
    <Card className="border-white/15 bg-[#0e0e14]/90 shadow-2xl shadow-violet-950/25 backdrop-blur-xl">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-white">
            <Zap className="size-4 text-amber-400" />
            Live Edge Test (Hits Real Cloudflare Worker)
          </CardTitle>
          <Badge variant="secondary" className="border border-white/10 bg-white/5 font-mono text-xs text-zinc-300">
            POST /v1/check-signup
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Try john.doe+spam@gmail.com or test@mailinator.com"
            aria-label="Email address to check"
            className="border-white/15 bg-black/50 font-mono text-sm text-white placeholder:text-zinc-500"
          />
          <Button
            type="submit"
            disabled={loading}
            className="bg-white text-zinc-950 hover:bg-zinc-200 sm:w-32"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : "Check Now"}
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400">Try:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.email}
              type="button"
              onClick={() => {
                setEmail(preset.email);
                void runCheck(preset.email);
              }}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-violet-400/40 hover:bg-white/10 hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
            <AlertTriangle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="space-y-3 rounded-lg border border-white/10 bg-black/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.allowed ? (
                  <CheckCircle2 className="size-5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="size-5 text-red-400" />
                )}
                <span className="text-sm font-semibold text-white">
                  {REASON_LABELS[result.reason] || result.reason}
                </span>
              </div>
              <Badge
                variant={result.allowed ? "secondary" : "destructive"}
                className="font-mono"
              >
                {result.allowed ? "ALLOW" : "BLOCK"} · {result.latencyMs}ms edge
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1 text-xs sm:grid-cols-3">
              <div className="rounded-md border border-white/10 bg-[#101016] p-2.5">
                <div className="text-zinc-400">Normalized Email</div>
                <div className="mt-0.5 truncate font-mono font-medium text-zinc-100">
                  {result.canonicalEmail || "—"}
                </div>
                {normalizedChanged && (
                  <div className="mt-0.5 text-[11px] text-amber-400">
                    Alias/dot trick stripped
                  </div>
                )}
              </div>

              <div className="rounded-md border border-white/10 bg-[#101016] p-2.5">
                <div className="text-zinc-400">Disposable Domain</div>
                <div className="mt-0.5 font-mono font-medium text-zinc-100">
                  {result.checks.disposable ? "Yes (Blocked)" : "No"}
                </div>
              </div>

              <div className="rounded-md border border-white/10 bg-[#101016] p-2.5">
                <div className="text-zinc-400">MX Mail Server</div>
                <div className="mt-0.5 font-mono font-medium text-zinc-100">
                  {result.checks.mxValid ? "Valid" : "Invalid / Missing"}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
