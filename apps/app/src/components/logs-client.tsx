"use client";

import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import type { CheckLogRecord } from "@/lib/types";

interface LogsClientProps {
  projectId: string;
  initialLogs: CheckLogRecord[];
}

export function LogsClient({ projectId, initialLogs }: LogsClientProps) {
  const [logs, setLogs] = useState<CheckLogRecord[]>(initialLogs);
  const [eventType, setEventType] = useState("all");
  const [verdict, setVerdict] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<CheckLogRecord | null>(null);

  async function fetchLogs(
    nextType = eventType,
    nextVerdict = verdict,
    nextSearch = search
  ) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ projectId });
      if (nextType !== "all") qs.set("eventType", nextType);
      if (nextVerdict !== "all") qs.set("verdict", nextVerdict);
      if (nextSearch.trim()) qs.set("search", nextSearch.trim());

      const res = await fetch(`/api/logs?${qs.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { logs: CheckLogRecord[] };
        setLogs(data.logs);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-white/10 bg-[#141418]">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg text-white">Live Edge Check Logs</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchLogs()}
            disabled={loading}
            className="gap-1.5 border-white/15 bg-white/5 text-xs"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchLogs();
          }}
          className="grid gap-3 sm:grid-cols-4"
        >
          <div className="relative sm:col-span-2">
            <Search className="absolute top-2.5 left-3 size-4 text-zinc-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by reason, domain, model, or hash..."
              className="border-white/15 bg-black/50 pl-9 text-xs"
            />
          </div>

          <Select
            value={eventType}
            onValueChange={(v) => {
              setEventType(v);
              void fetchLogs(v, verdict, search);
            }}
          >
            <SelectTrigger className="border-white/15 bg-black/50 text-xs">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent className="border-white/15 bg-[#141418] text-white">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="signup">Signup</SelectItem>
              <SelectItem value="budget">Budget</SelectItem>
              <SelectItem value="usage">Usage</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={verdict}
            onValueChange={(v) => {
              setVerdict(v);
              void fetchLogs(eventType, v, search);
            }}
          >
            <SelectTrigger className="border-white/15 bg-black/50 text-xs">
              <SelectValue placeholder="Verdict" />
            </SelectTrigger>
            <SelectContent className="border-white/15 bg-[#141418] text-white">
              <SelectItem value="all">All Verdicts</SelectItem>
              <SelectItem value="block">Blocked Only</SelectItem>
              <SelectItem value="allow">Allowed Only</SelectItem>
            </SelectContent>
          </Select>
        </form>
      </CardHeader>

      <CardContent>
        {logs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 py-12 text-center text-sm text-zinc-400">
            No events recorded for this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Time</TableHead>
                  <TableHead className="text-zinc-400">Type</TableHead>
                  <TableHead className="text-zinc-400">Verdict</TableHead>
                  <TableHead className="text-zinc-400">Reason</TableHead>
                  <TableHead className="text-zinc-400">Target</TableHead>
                  <TableHead className="text-right text-zinc-400">Est. Saved</TableHead>
                  <TableHead className="text-right text-zinc-400">Latency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((row) => (
                  <TableRow
                    key={row.id}
                    onClick={() => setSelected(row)}
                    className="cursor-pointer border-white/10 hover:bg-white/5"
                  >
                    <TableCell className="font-mono text-xs text-zinc-400">
                      {new Date(row.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-mono text-xs uppercase text-zinc-300">
                      {row.event_type}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={row.verdict === "block" ? "destructive" : "secondary"}
                        className="font-mono text-[11px] uppercase"
                      >
                        {row.verdict}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-white">
                      {row.reason}
                    </TableCell>
                    <TableCell className="max-w-[160px] truncate font-mono text-xs text-zinc-400">
                      {row.domain || row.model || `${row.identifier_hash.slice(0, 10)}...`}
                    </TableCell>
                    <TableCell className="text-primary text-right font-mono text-xs">
                      ${row.est_saved_usd.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-zinc-400">
                      {row.latency_ms}ms
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="border-white/15 bg-[#141418] text-white">
          <DialogHeader>
            <DialogTitle className="font-mono text-base">
              Event Inspector #{selected?.id}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Privacy-safe telemetry captured asynchronously at the Cloudflare edge.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-black/50 p-3">
                <div>
                  <span className="text-zinc-500">Event Type</span>
                  <div className="mt-0.5 text-white uppercase">{selected.event_type}</div>
                </div>
                <div>
                  <span className="text-zinc-500">Verdict / Reason</span>
                  <div className="mt-0.5 text-white">
                    {selected.verdict.toUpperCase()} ({selected.reason})
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Domain / Model</span>
                  <div className="mt-0.5 text-white">
                    {selected.domain || selected.model || "—"}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Latency</span>
                  <div className="text-primary mt-0.5">{selected.latency_ms}ms</div>
                </div>
                <div>
                  <span className="text-zinc-500">Request Cost USD</span>
                  <div className="mt-0.5 text-white">${selected.cost_usd.toFixed(6)}</div>
                </div>
                <div>
                  <span className="text-zinc-500">Est. Saved USD</span>
                  <div className="text-primary mt-0.5">${selected.est_saved_usd.toFixed(4)}</div>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/50 p-3">
                <span className="text-zinc-500">Salted Identifier Hash</span>
                <div className="mt-1 break-all text-zinc-300">{selected.identifier_hash}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
