"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        if (posthog.__loaded) {
          posthog.capture("rule_updated", {
            projectId: project.id,
            emergencyFreeze: rules.emergencyFreezeFreeTier,
          });
        }
      } catch {
        // Ignore analytics errors
      }

      setStatusMsg(
        kvSyncConfigured
          ? "Rules saved."
          : "Rules saved. Changes may take a moment to apply.",
      );
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="space-y-5 rounded-xl bg-card p-5 md:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-medium text-white">Sign-up checks</h2>
          <p className="text-xs text-zinc-400">
            Control what <code className="font-mono text-zinc-200">/v1/check-signup</code> blocks
            for {project.name}.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-4">
            <div>
              <Label className="text-sm text-white">Block disposable emails</Label>
              <p className="text-xs text-zinc-400">
                Rejects known throwaway and temporary email domains.
              </p>
            </div>
            <Switch
              checked={rules.blockDisposable}
              onCheckedChange={(v) => updateRule("blockDisposable", v)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-4">
            <div>
              <Label className="text-sm text-white">Group Gmail and Outlook aliases</Label>
              <p className="text-xs text-zinc-400">
                Treats j.doe+trial2@gmail.com and johndoe@gmail.com as the same inbox.
              </p>
            </div>
            <Switch
              checked={rules.normalizeAliases}
              onCheckedChange={(v) => updateRule("normalizeAliases", v)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-4">
            <div>
              <Label className="text-sm text-white">Check mail server records</Label>
              <p className="text-xs text-zinc-400">
                Rejects typo and fake domains that cannot receive email.
              </p>
            </div>
            <Switch
              checked={rules.checkMx}
              onCheckedChange={(v) => updateRule("checkMx", v)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="max-ip" className="text-xs text-zinc-300">
                Max sign-ups per IP (24h)
              </Label>
              <Input
                id="max-ip"
                type="number"
                min={1}
                value={rules.maxSignupsPerIp24h}
                onChange={(e) =>
                  updateRule("maxSignupsPerIp24h", Math.max(1, Number(e.target.value) || 1))
                }
                className="h-10 border-white/12 bg-sidebar font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="max-alias" className="text-xs text-zinc-300">
                Max sign-ups per inbox
              </Label>
              <Input
                id="max-alias"
                type="number"
                min={1}
                value={rules.maxSignupsPerCanonicalEmail}
                onChange={(e) =>
                  updateRule(
                    "maxSignupsPerCanonicalEmail",
                    Math.max(1, Number(e.target.value) || 1),
                  )
                }
                className="h-10 border-white/12 bg-sidebar font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trial-usd" className="text-xs text-zinc-300">
                Average cost per free user ($)
              </Label>
              <Input
                id="trial-usd"
                type="number"
                step="0.05"
                min={0}
                value={trialValueUsd}
                onChange={(e) => setTrialValueUsd(e.target.value)}
                className="h-10 border-white/12 bg-sidebar font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5 rounded-xl bg-card p-5 md:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-medium text-white">AI spend limits</h2>
          <p className="text-xs text-zinc-400">
            Configure monthly caps and rate limits for{" "}
            <code className="font-mono text-zinc-200">/v1/check-budget</code>.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="free-cap" className="text-xs text-zinc-300">
              Free monthly cap ($)
            </Label>
            <Input
              id="free-cap"
              type="number"
              step="0.05"
              min={0}
              value={rules.freeMonthlyUsdCap}
              onChange={(e) =>
                updateRule("freeMonthlyUsdCap", Math.max(0, Number(e.target.value) || 0))
              }
              className="h-10 border-white/12 bg-sidebar font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pro-cap" className="text-xs text-zinc-300">
              Pro monthly cap ($)
            </Label>
            <Input
              id="pro-cap"
              type="number"
              step="0.25"
              min={0}
              value={rules.proMonthlyUsdCap}
              onChange={(e) =>
                updateRule("proMonthlyUsdCap", Math.max(0, Number(e.target.value) || 0))
              }
              className="h-10 border-white/12 bg-sidebar font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rpm" className="text-xs text-zinc-300">
              Max requests / minute
            </Label>
            <Input
              id="rpm"
              type="number"
              min={1}
              value={rules.maxRequestsPerMinute}
              onChange={(e) =>
                updateRule("maxRequestsPerMinute", Math.max(1, Number(e.target.value) || 1))
              }
              className="h-10 border-white/12 bg-sidebar font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="max-chars" className="text-xs text-zinc-300">
              Max prompt length
            </Label>
            <Input
              id="max-chars"
              type="number"
              step="1000"
              min={100}
              value={rules.maxPromptChars}
              onChange={(e) =>
                updateRule("maxPromptChars", Math.max(100, Number(e.target.value) || 100))
              }
              className="h-10 border-white/12 bg-sidebar font-mono"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/8 pt-4">
          <div>
            <Label className="text-sm text-white">Pause free-tier AI requests</Label>
            <p className="text-xs text-zinc-400">
              Stops free-tier AI requests immediately while keeping paid users running.
            </p>
          </div>
          <Switch
            checked={rules.emergencyFreezeFreeTier}
            onCheckedChange={(v) => updateRule("emergencyFreezeFreeTier", v)}
          />
        </div>
      </div>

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
          className="bg-primary text-primary-foreground h-10 gap-2 px-5 font-semibold hover:bg-primary/90"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save rules
        </Button>
      </div>
    </form>
  );
}
