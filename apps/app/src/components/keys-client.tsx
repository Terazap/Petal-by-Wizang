"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { Check, Copy, KeyRound, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ApiKeyRecord } from "@/lib/types";

interface KeysClientProps {
  projectId: string;
  projectName: string;
  initialKeys: ApiKeyRecord[];
}

export function KeysClient({ projectId, projectName, initialKeys }: KeysClientProps) {
  const router = useRouter();
  const [keys, setKeys] = useState<ApiKeyRecord[]>(initialKeys);
  const [keyName, setKeyName] = useState("Production Server Key");
  const [mode, setMode] = useState<"live" | "test">("live");
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [kvStatus, setKvStatus] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);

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
        posthog.capture("api_key_created", { projectId, mode });
      } catch {
        // Ignore
      }

      setNewRawKey(data.rawKey);
      setKvStatus(Boolean(data.kvSynced));
      setKeys((prev) => [data.key as ApiKeyRecord, ...prev]);
      router.refresh();
    } catch {
      setError("Network error creating key.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(keyId: string) {
    setRevokingId(keyId);
    setError(null);
    try {
      const res = await fetch(`/api/keys?keyId=${encodeURIComponent(keyId)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        try {
          posthog.capture("api_key_revoked", { projectId, keyId });
        } catch {
          // Ignore
        }
        setKeys((prev) =>
          prev.map((k) => (k.id === keyId ? { ...k, status: "revoked" } : k))
        );
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Could not revoke key.");
      }
    } finally {
      setRevokingId(null);
    }
  }

  async function copyRawKey() {
    if (!newRawKey) return;
    await navigator.clipboard.writeText(newRawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6">
      <Card className="border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-white">
            <KeyRound className="text-primary size-5" /> Create API Key ({projectName})
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Plaintext keys are displayed once and hashed (SHA-256) before saving to Neon &amp; Cloudflare KV.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleCreateKey} className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Key name (e.g. Vercel Prod)"
              required
              className="border-white/15 bg-black/50"
            />
            <Select value={mode} onValueChange={(v) => setMode(v === "test" ? "test" : "live")}>
              <SelectTrigger className="border-white/15 bg-black/50 sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/15 bg-[#141418] text-white">
                <SelectItem value="live">bg_live_*</SelectItem>
                <SelectItem value="test">bg_test_*</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="submit"
              disabled={creating}
              className="bg-primary text-primary-foreground gap-1.5 font-semibold"
            >
              <Plus className="size-4" />
              {creating ? "Generating..." : "Generate Key"}
            </Button>
          </form>

          {error && <p className="text-xs text-red-400">{error}</p>}

          {newRawKey && (
            <div className="border-primary/40 bg-primary/10 space-y-2 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-primary text-xs font-semibold uppercase">
                  Copy your new key now — it won&apos;t be shown again
                </span>
                {kvStatus !== null && (
                  <Badge variant="outline" className="border-primary/30 text-primary text-[10px]">
                    {kvStatus ? "Synced to Edge KV" : "DB Saved (KV Token Unset)"}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 overflow-x-auto rounded border border-white/15 bg-black/70 px-3 py-2 font-mono text-xs text-white">
                  {newRawKey}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void copyRawKey()}
                  className="gap-1.5 border-white/20"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-[#141418]">
        <CardHeader>
          <CardTitle className="text-base text-white">Issued Keys</CardTitle>
        </CardHeader>
        <CardContent>
          {keys.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-400">
              No API keys created yet for this project.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-zinc-400">Name</TableHead>
                    <TableHead className="text-zinc-400">Prefix</TableHead>
                    <TableHead className="text-zinc-400">Status</TableHead>
                    <TableHead className="text-zinc-400">Created</TableHead>
                    <TableHead className="text-right text-zinc-400">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keys.map((k) => (
                    <TableRow key={k.id} className="border-white/10">
                      <TableCell className="font-medium text-white">{k.name}</TableCell>
                      <TableCell className="font-mono text-xs text-zinc-300">
                        {k.key_prefix}••••••••
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={k.status === "active" ? "secondary" : "destructive"}
                          className="font-mono text-[11px] uppercase"
                        >
                          {k.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-zinc-400">
                        {new Date(k.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {k.status === "active" ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={revokingId === k.id}
                            onClick={() => void handleRevoke(k.id)}
                            className="h-8 gap-1 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300"
                          >
                            <Trash2 className="size-3.5" />
                            {revokingId === k.id ? "Revoking..." : "Revoke"}
                          </Button>
                        ) : (
                          <span className="text-xs text-zinc-500">Revoked</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
