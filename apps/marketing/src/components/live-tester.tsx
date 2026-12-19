"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import Button1 from "@/components/button-1";
import Button5 from "@/components/button-5";
import Button9 from "@/components/button-9";
import Button11 from "@/components/button-11";
import Pagination14 from "@/components/pagination-14";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

interface HistoryEntry {
  id: string;
  email: string;
  canonicalEmail: string;
  allowed: boolean;
  reason: string;
  latencyMs: number;
  isExample?: boolean;
}

const PRESETS = [
  { label: "Gmail alias", email: "john.doe+trial5@gmail.com" },
  { label: "Disposable inbox", email: "fake@mailinator.com" },
  { label: "Fake domain", email: "bot@notarealdomain123.invalid" },
  { label: "Work email", email: "founder@stripe.com" },
];

const REASON_LABELS: Record<string, string> = {
  ok: "Clean email — safe to grant a free trial",
  disposable_email: "Blocked: throwaway email domain",
  invalid_mx: "Blocked: no working mail server for this domain",
  invalid_email: "Blocked: invalid email format",
  duplicate_alias: "Blocked: matches an earlier sign-up",
  ip_limit_exceeded: "Blocked: too many sign-ups from this IP",
};

const SHORT_REASONS: Record<string, string> = {
  ok: "Allowed",
  disposable_email: "Disposable domain",
  invalid_mx: "Missing mail server",
  invalid_email: "Invalid format",
  duplicate_alias: "Duplicate alias",
  ip_limit_exceeded: "IP limit reached",
};

const SAMPLE_HISTORY: HistoryEntry[] = [
  {
    id: "ex-1",
    email: "fake@mailinator.com",
    canonicalEmail: "fake@mailinator.com",
    allowed: false,
    reason: "disposable_email",
    latencyMs: 11,
    isExample: true,
  },
  {
    id: "ex-2",
    email: "john.doe+trial5@gmail.com",
    canonicalEmail: "johndoe@gmail.com",
    allowed: false,
    reason: "duplicate_alias",
    latencyMs: 13,
    isExample: true,
  },
  {
    id: "ex-3",
    email: "founder@acme.com",
    canonicalEmail: "founder@acme.com",
    allowed: true,
    reason: "ok",
    latencyMs: 9,
    isExample: true,
  },
  {
    id: "ex-4",
    email: "bot@notarealdomain123.invalid",
    canonicalEmail: "bot@notarealdomain123.invalid",
    allowed: false,
    reason: "invalid_mx",
    latencyMs: 16,
    isExample: true,
  },
  {
    id: "ex-5",
    email: "a.b.c+free2@googlemail.com",
    canonicalEmail: "abc@gmail.com",
    allowed: false,
    reason: "duplicate_alias",
    latencyMs: 12,
    isExample: true,
  },
  {
    id: "ex-6",
    email: "maya@company.io",
    canonicalEmail: "maya@company.io",
    allowed: true,
    reason: "ok",
    latencyMs: 10,
    isExample: true,
  },
];

const PAGE_SIZE = 2;

export function LiveTester() {
  const [email, setEmail] = useState("john.doe+trial5@gmail.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoCheckResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(SAMPLE_HISTORY);
  const [page, setPage] = useState(1);

  const isEmpty = !email.trim();
  const totalPages = Math.max(1, Math.ceil(history.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = history.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  async function runCheck(targetEmail: string) {
    const trimmed = targetEmail.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      if (posthog.__loaded) {
        posthog.capture("demo_check_submitted", { domain: trimmed.split("@")[1] || "invalid" });
      }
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
        const parsed = data as DemoCheckResult;
        setResult(parsed);
        setHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            email: trimmed,
            canonicalEmail: parsed.canonicalEmail || trimmed,
            allowed: parsed.allowed,
            reason: parsed.reason,
            latencyMs: parsed.latencyMs,
            isExample: false,
          },
          ...prev,
        ]);
        setPage(1);
      }
    } catch {
      setError("Network error. Please try again.");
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
    <Card className="rounded-2xl border-white/10 bg-[#141418]">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-white">
          Try the sign-up checker
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Paste any email to see how Petal handles throwaway domains, Gmail dot and plus aliases,
          and missing mail servers.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Try john.doe+spam@gmail.com or test@mailinator.com"
            aria-label="Email address to check"
            className="h-10 border-white/15 bg-black/50 font-mono text-sm text-white placeholder:text-zinc-500"
          />
          {loading ? (
            <Button9 label="Checking" className="h-10 sm:w-36" />
          ) : isEmpty ? (
            <Button5 label="Enter email" className="h-10 sm:w-36" />
          ) : (
            <Button1 type="submit" className="h-10 sm:w-36">
              Check email
            </Button1>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400">Examples:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.email}
              type="button"
              onClick={() => {
                setEmail(preset.email);
                void runCheck(preset.email);
              }}
              className="rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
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
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.allowed ? (
                  <CheckCircle2 className="text-primary size-5" />
                ) : (
                  <ShieldAlert className="size-5 text-red-400" />
                )}
                <span className="text-sm font-semibold text-white">
                  {REASON_LABELS[result.reason] || result.reason}
                </span>
              </div>
              <span className="font-mono text-xs text-zinc-400">
                {result.allowed ? "Allowed" : "Blocked"} · {result.latencyMs}ms
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1 text-xs sm:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-[#101014] p-2.5">
                <div className="text-zinc-400">Normalized email</div>
                <div className="mt-0.5 truncate font-mono font-medium text-zinc-100">
                  {result.canonicalEmail || "—"}
                </div>
                {normalizedChanged && (
                  <div className="text-primary mt-0.5 text-[11px]">Alias or dots removed</div>
                )}
              </div>

              <div className="rounded-lg border border-white/10 bg-[#101014] p-2.5">
                <div className="text-zinc-400">Disposable domain</div>
                <div className="mt-0.5 font-mono font-medium text-zinc-100">
                  {result.checks.disposable ? "Yes" : "No"}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#101014] p-2.5">
                <div className="text-zinc-400">Mail server (MX)</div>
                <div className="mt-0.5 font-mono font-medium text-zinc-100">
                  {result.checks.mxValid ? "Valid" : "Missing"}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-medium text-white">Recent checks</h3>
              <p className="text-xs text-zinc-400">
                Includes sample rows until you run or clear them.
              </p>
            </div>
            <Button11
              label="Clear history"
              disabled={history.length === 0}
              onClick={() => {
                setHistory([]);
                setPage(1);
              }}
            />
          </div>

          {pageItems.length > 0 ? (
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/30">
              {pageItems.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono font-medium text-zinc-100">{row.email}</p>
                    <p className="mt-0.5 text-zinc-400">
                      {SHORT_REASONS[row.reason] || row.reason}
                      {row.isExample ? " (sample)" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className={row.allowed ? "text-primary" : "text-red-400"}>
                      {row.allowed ? "Allow" : "Block"}
                    </span>
                    <span className="text-zinc-500">{row.latencyMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs text-zinc-500">
              History cleared. Run a check above to add a result.
            </div>
          )}

          {history.length > PAGE_SIZE && (
            <Pagination14 page={safePage} totalPages={totalPages} onPageChange={setPage} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
