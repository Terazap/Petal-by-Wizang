"use client";

import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const EVENT_LABELS: Record<string, string> = {
  signup: "Sign-up",
  budget: "Budget",
  usage: "Usage",
};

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
    nextSearch = search,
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
    <div className="space-y-5 rounded-xl bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-medium text-white">Recent checks</h2>
          <p className="text-xs text-zinc-400">
            Updates when you load the page, change filters, or click Refresh.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchLogs()}
          disabled={loading}
          className="h-9 gap-1.5 border-white/12 bg-background text-xs hover:bg-card-hover"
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
          <Search className="absolute top-3 left-3 size-4 text-zinc-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reason, domain, or model..."
            className="h-10 border-white/12 bg-sidebar pl-9 text-xs"
          />
        </div>

        <Select
          value={eventType}
          onValueChange={(v) => {
            setEventType(v);
            void fetchLogs(v, verdict, search);
          }}
        >
          <SelectTrigger className="h-10 border-white/12 bg-sidebar text-xs">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent className="border-white/12 bg-popover text-white">
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="signup">Sign-up</SelectItem>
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
          <SelectTrigger className="h-10 border-white/12 bg-sidebar text-xs">
            <SelectValue placeholder="Result" />
          </SelectTrigger>
          <SelectContent className="border-white/12 bg-popover text-white">
            <SelectItem value="all">All results</SelectItem>
            <SelectItem value="block">Blocked only</SelectItem>
            <SelectItem value="allow">Allowed only</SelectItem>
          </SelectContent>
        </Select>
      </form>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 py-12 text-center text-sm text-zinc-400">
          No checks match this filter yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/8 bg-sidebar/70">
          <Table>
            <TableHeader>
              <TableRow className="border-white/8 hover:bg-transparent">
                <TableHead className="text-zinc-400">Time</TableHead>
                <TableHead className="text-zinc-400">Type</TableHead>
                <TableHead className="text-zinc-400">Result</TableHead>
                <TableHead className="text-zinc-400">Reason</TableHead>
                <TableHead className="text-zinc-400">Target</TableHead>
                <TableHead className="text-right text-zinc-400">Est. saved</TableHead>
                <TableHead className="text-right text-zinc-400">Time (ms)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => setSelected(row)}
                  className="cursor-pointer border-white/8 hover:bg-white/[0.04]"
                >
                  <TableCell className="font-mono text-xs text-zinc-400">
                    {new Date(row.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-300">
                    {EVENT_LABELS[row.event_type] || row.event_type}
                  </TableCell>
                  <TableCell
                    className={
                      row.verdict === "block"
                        ? "text-xs font-medium text-red-400"
                        : "text-primary text-xs font-medium"
                    }
                  >
                    {row.verdict === "block" ? "Blocked" : "Allowed"}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-white">{row.reason}</TableCell>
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

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="border-white/12 bg-popover text-white">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Check details #{selected?.id}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Request metadata recorded for this check.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-sidebar p-3.5">
                <div>
                  <span className="text-zinc-500">Type</span>
                  <div className="mt-0.5 font-medium text-white">
                    {EVENT_LABELS[selected.event_type] || selected.event_type}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Result</span>
                  <div className="mt-0.5 font-mono text-white">
                    {selected.verdict === "block" ? "Blocked" : "Allowed"} ({selected.reason})
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Domain / Model</span>
                  <div className="mt-0.5 font-mono text-white">
                    {selected.domain || selected.model || "—"}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Response time</span>
                  <div className="text-primary mt-0.5 font-mono">{selected.latency_ms}ms</div>
                </div>
                <div>
                  <span className="text-zinc-500">Request cost</span>
                  <div className="mt-0.5 font-mono text-white">
                    ${selected.cost_usd.toFixed(6)}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Est. saved</span>
                  <div className="text-primary mt-0.5 font-mono">
                    ${selected.est_saved_usd.toFixed(4)}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-sidebar p-3.5">
                <span className="text-zinc-500">Anonymized ID</span>
                <div className="mt-1 break-all font-mono text-zinc-300">
                  {selected.identifier_hash}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
