"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { ProjectRecord, ProjectRules } from "@/lib/types";

interface RulesClientProps {
  project: ProjectRecord;
  kvSyncConfigured: boolean;
}

export function RulesClient({ project, kvSyncConfigured }: RulesClientProps) {
  const router = useRouter();
  const [rules, setRules] = useState<ProjectRules>(project.rules_json);
  const [trialValueUsd, setTrialValueUsd] = useState(String(project.trial_value_usd));
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function updateRule<K extends keyof ProjectRules>(key: K, value: ProjectRules[K]) {
    setRules((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}/rules`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rules,
          trialValueUsd: parseFloat(trialValueUsd) || 0.5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not save rules.");
        return;
      }

      try {
        posthog.capture("rule_updated", {
          projectId: project.id,
          emergencyFreeze: rules.emergencyFreezeFreeTier,
        });
      } catch {
        // Ignore
      }

      setStatusMsg(
        kvSyncConfigured
          ? `Saved to Postgres and synced to ${data.kvSyncedCount ?? 0} edge key(s).`
          : "Saved to Neon Postgres. Add CLOUDFLARE_API_TOKEN to enable instant edge KV push."
      );
      router.refresh();
    } catch {
      setErrorMsg("Network error saving project rules.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card className="border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="text-lg text-white">Sign-Up Abuse Shield</CardTitle>
          <CardDescription className="text-zinc-400">
            Configure what <code className="font-mono text-zinc-200">/v1/check-signup</code> blocks for {project.name}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <Label className="text-sm text-white">Block Disposable Emails</Label>
              <p className="text-xs text-zinc-400">
                Checks 110,000+ throwaway email domains stored in Workers KV.
              </p>
            </div>
            <Switch
              checked={rules.blockDisposable}
              onCheckedChange={(v) => updateRule("blockDisposable", v)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <Label className="text-sm text-white">Normalize Gmail/Outlook +Aliases &amp; Dots</Label>
              <p className="text-xs text-zinc-400">
                Maps j.doe+trial2@gmail.com to johndoe@gmail.com to catch repeat trials.
              </p>
            </div>
            <Switch
              checked={rules.normalizeAliases}
              onCheckedChange={(v) => updateRule("normalizeAliases", v)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <Label className="text-sm text-white">Verify Domain MX Mail Servers</Label>
              <p className="text-xs text-zinc-400">
                Blocks nonexistent typo domains via Cloudflare DNS-over-HTTPS.
              </p>
            </div>
            <Switch
              checked={rules.checkMx}
              onCheckedChange={(v) => updateRule("checkMx", v)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="max-ip">Max Signups / IP (24h)</Label>
              <Input
                id="max-ip"
                type="number"
                min={1}
                value={rules.maxSignupsPerIp24h}
                onChange={(e) =>
                  updateRule("maxSignupsPerIp24h", Math.max(1, Number(e.target.value) || 1))
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="max-alias">Max Signups / Canonical Email</Label>
              <Input
                id="max-alias"
                type="number"
                min={1}
                value={rules.maxSignupsPerCanonicalEmail}
                onChange={(e) =>
                  updateRule(
                    "maxSignupsPerCanonicalEmail",
                    Math.max(1, Number(e.target.value) || 1)
                  )
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trial-usd">Est. Trial Cost ($ USD)</Label>
              <Input
                id="trial-usd"
                type="number"
                step="0.05"
                min={0}
                value={trialValueUsd}
                onChange={(e) => setTrialValueUsd(e.target.value)}
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="text-lg text-white">AI Token &amp; Cost Caps</CardTitle>
          <CardDescription className="text-zinc-400">
            Configure <code className="font-mono text-zinc-200">/v1/check-budget</code> dollar limits and burst ceilings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="free-cap">Free Monthly Cap ($)</Label>
              <Input
                id="free-cap"
                type="number"
                step="0.05"
                min={0}
                value={rules.freeMonthlyUsdCap}
                onChange={(e) =>
                  updateRule("freeMonthlyUsdCap", Math.max(0, Number(e.target.value) || 0))
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pro-cap">Pro Monthly Cap ($)</Label>
              <Input
                id="pro-cap"
                type="number"
                step="0.25"
                min={0}
                value={rules.proMonthlyUsdCap}
                onChange={(e) =>
                  updateRule("proMonthlyUsdCap", Math.max(0, Number(e.target.value) || 0))
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rpm">Max Requests / Min</Label>
              <Input
                id="rpm"
                type="number"
                min={1}
                value={rules.maxRequestsPerMinute}
                onChange={(e) =>
                  updateRule("maxRequestsPerMinute", Math.max(1, Number(e.target.value) || 1))
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="max-chars">Max Prompt Chars</Label>
              <Input
                id="max-chars"
                type="number"
                step="1000"
                min={100}
                value={rules.maxPromptChars}
                onChange={(e) =>
                  updateRule("maxPromptChars", Math.max(100, Number(e.target.value) || 100))
                }
                className="border-white/15 bg-black/50 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div>
              <Label className="text-sm text-white">Free Tier Emergency Freeze</Label>
              <p className="text-xs text-zinc-400">
                Blocks all free-tier AI requests immediately while keeping paid users unaffected.
              </p>
            </div>
            <Switch
              checked={rules.emergencyFreezeFreeTier}
              onCheckedChange={(v) => updateRule("emergencyFreezeFreeTier", v)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {statusMsg && (
            <div className="text-primary flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 className="size-4" />
              <span>{statusMsg}</span>
            </div>
          )}
          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="bg-primary text-primary-foreground gap-2 font-semibold"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save &amp; Sync Rules
        </Button>
      </div>
    </form>
  );
}
