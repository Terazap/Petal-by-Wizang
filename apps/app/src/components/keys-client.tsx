"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { Check, CheckCircle2, Copy, KeyRound, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ApiKeyRecord } from "@/lib/types";

interface KeysClientProps {
  projectId: string;
  projectName: string;
  initialKeys: ApiKeyRecord[];
}

export function KeysClient({ projectId, projectName, initialKeys }: KeysClientProps) {
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKeyRecord[]>(initialKeys);
  const [keyName, setKeyName] = useState("Production server");
  const [mode, setMode] = useState<"live" | "test">("live");
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [readyNote, setReadyNote] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setActionMessage(null);

    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, name: keyName, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create API key.");
        return;
      }

      try {
        if (posthog.__loaded) {
          posthog.capture("api_key_created", { projectId, mode });
        }
      } catch {
        // Ignore analytics errors
      }

      setNewRawKey(data.rawKey);
      setReadyNote(
        data.kvSynced
          ? "API key created and ready to use."
          : "API key created. It may take a moment to finish activating.",
      );
      setKeys((prev) => [data.key as ApiKeyRecord, ...prev]);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(keyId: string) {
    setRevokingId(keyId);
    setError(null);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/keys?keyId=${encodeURIComponent(keyId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        try {
          if (posthog.__loaded) {
            posthog.capture("api_key_revoked", { projectId, keyId });
          }
        } catch {
          // Ignore analytics errors
        }
        setKeys((prev) =>
          prev.map((k) => (k.id === keyId ? { ...k, status: "revoked" } : k)),
        );
        setActionMessage("API key revoked.");
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Could not revoke API key.");
      }
    } finally {
      setRevokingId(null);
    }
  }

  async function copyRawKey() {
    if (!newRawKey) return;
    try {
      await navigator.clipboard.writeText(newRawKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-xl bg-card p-5 md:p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-zinc-400" />
            <h2 className="font-medium text-white">Create a key ({projectName})</h2>
          </div>
          <p className="text-xs text-zinc-400">
            Keys are shown once when created. Store them on your server and never expose them in
            browser code.
          </p>
        </div>

        <form onSubmit={handleCreateKey} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            placeholder="Key name (e.g. Production server)"
            required
            className="h-10 border-white/12 bg-sidebar"
          />
          <Select value={mode} onValueChange={(v) => setMode(v === "test" ? "test" : "live")}>
            <SelectTrigger className="h-10 border-white/12 bg-sidebar sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-white/12 bg-popover text-white">
              <SelectItem value="live">Live (bg_live_...)</SelectItem>
              <SelectItem value="test">Test (bg_test_...)</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="submit"
            disabled={creating}
            className="bg-primary text-primary-foreground h-10 shrink-0 gap-1.5 px-4 font-semibold hover:bg-primary/90"
          >
            <Plus className="size-4" />
            {creating ? "Creating..." : "Create key"}
          </Button>
        </form>

        {error && <p className="text-xs text-red-400">{error}</p>}

        {newRawKey && (
          <div className="border-primary/35 bg-primary/10 space-y-2.5 rounded-xl border p-4">
            <div className="space-y-0.5">
              <p className="text-primary flex items-center gap-1.5 text-xs font-medium">
                <CheckCircle2 className="size-3.5" />
                {readyNote || "API key created."}
              </p>
              <p className="text-xs text-zinc-300">
                Copy it now — it will not be shown again.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 overflow-x-auto rounded-lg border border-white/12 bg-sidebar px-3 py-2 font-mono text-xs text-white">
                {newRawKey}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyRawKey()}
                className="h-9 shrink-0 gap-1.5 border-white/15 bg-background hover:bg-card-hover"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium text-white">
            Issued keys ({keys.length})
          </h2>
          {actionMessage && (
            <span className="text-primary flex items-center gap-1.5 text-xs font-medium">
              <CheckCircle2 className="size-3.5" />
              {actionMessage}
            </span>
          )}
        </div>

        {keys.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-zinc-400">
            No API keys created for this project yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {keys.map((k) => (
              <div
                key={k.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-4 py-3.5 transition-colors hover:bg-card-hover"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-sidebar text-zinc-400">
                    <KeyRound className="size-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium text-white">{k.name}</p>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
                      <span className="font-mono">{k.key_prefix}••••••••</span>
                      <span className="size-1 rounded-full bg-zinc-600" />
                      <span>{new Date(k.created_at).toLocaleDateString()}</span>
                      <span className="size-1 rounded-full bg-zinc-600" />
                      <span className={k.status === "active" ? "text-primary" : "text-red-400"}>
                        {k.status === "active" ? "Active" : "Revoked"}
                      </span>
                    </div>
                  </div>
                </div>

                {k.status === "active" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={revokingId === k.id}
                    onClick={() => void handleRevoke(k.id)}
                    className="h-9 gap-1.5 px-3 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="size-3.5" />
                    {revokingId === k.id ? "Revoking..." : "Revoke"}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
