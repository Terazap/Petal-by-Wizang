"use client";

import React from "react";
import { RiCloseFill } from "react-icons/ri";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface NotificationSource {
  name: string;
  initials: string;
}

export interface NotificationEvent {
  id: string;
  source: NotificationSource;
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface NotificationGroup {
  id: string;
  label: string;
  items: NotificationEvent[];
}

export interface Notification4Props {
  title?: string;
  groups?: NotificationGroup[];
  onDismiss?: () => void;
  className?: string;
}

const defaultGroups: NotificationGroup[] = [
  {
    id: "signups",
    label: "Sign-ups",
    items: [
      {
        id: "disposable-domain",
        source: { name: "Disposable domain", initials: "TX" },
        title: "Blocked fake@mailinator.com",
        subtitle: "Disposable domain · 11ms",
        timestamp: "Just now",
      },
      {
        id: "alias-strip",
        source: { name: "Alias matching", initials: "+G" },
        title: "Grouped j.doe+trial5@gmail.com",
        subtitle: "Matches jdoe@gmail.com",
        timestamp: "2m ago",
      },
      {
        id: "mx-missing",
        source: { name: "Mail server check", initials: "MX" },
        title: "Rejected bot@fake-dns123.invalid",
        subtitle: "No mail server found",
        timestamp: "8m ago",
      },
    ],
  },
  {
    id: "ai-usage",
    label: "AI usage",
    items: [
      {
        id: "cap-warn",
        source: { name: "Spend cap", initials: "$" },
        title: "Paused user_481 at $0.15",
        subtitle: "Monthly free cap reached",
        timestamp: "14m ago",
      },
      {
        id: "prompt-size",
        source: { name: "Prompt limit", initials: "KB" },
        title: "Rejected 450KB prompt",
        subtitle: "Over prompt size limit",
        timestamp: "29m ago",
      },
    ],
  },
];

export default function Notification4({
  title = "Recent blocks",
  groups = defaultGroups,
  onDismiss,
  className,
}: Notification4Props) {
  return (
    <section className={cn("flex w-full max-w-sm items-center justify-center", className)}>
      <Card className="w-full gap-0 rounded-3xl border-white/10 bg-[#141418] pb-3 ring-0">
        <CardHeader className="flex flex-row items-center justify-between px-4 pb-2">
          <h3 className="text-base font-semibold tracking-tight text-white">{title}</h3>

          {onDismiss && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Hide recent blocks"
              onClick={onDismiss}
            >
              <RiCloseFill className="size-4" />
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-2.5 px-2.5">
          {groups.map((group) => (
            <NotificationGroupCard key={group.id} group={group} />
          ))}
        </CardContent>
      </Card>
    </section>
  );
}

function NotificationGroupCard({ group }: { group: NotificationGroup }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/5 bg-[#101014]">
      <div className="px-4 pt-3.5">
        <p className="text-xs font-medium text-zinc-400">{group.label}</p>
      </div>

      <div className="px-3 pt-1.5 pb-2">
        {group.items.map((event) => (
          <NotificationEventRow key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}

function NotificationEventRow({ event }: { event: NotificationEvent }) {
  return (
    <article className="flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-colors hover:bg-white/[0.04]">
      <Avatar className="size-9 shrink-0 border border-white/10 ring-0">
        <AvatarFallback className="bg-white/5 text-[11px] font-semibold text-zinc-300">
          {event.source.initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-xs font-medium text-zinc-100">{event.title}</h4>
        <p className="mt-0.5 truncate text-[11px] text-zinc-400">{event.subtitle}</p>
      </div>

      <span className="shrink-0 text-[11px] text-zinc-500">{event.timestamp}</span>
    </article>
  );
}
