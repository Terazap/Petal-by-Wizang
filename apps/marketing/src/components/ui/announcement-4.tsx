"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { HiArrowRight } from "react-icons/hi2";
import Button1 from "@/components/button-1";
import { Button } from "@/components/ui/button";

export default function Announcement4() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="w-full px-4 pt-3">
      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-center rounded-xl border border-white/10 bg-[#141418] px-4 py-2">
        <div className="flex flex-col items-center gap-2 pr-8 text-xs sm:flex-row sm:gap-3 sm:text-sm">
          <p className="font-medium text-zinc-200">
            Founding Pass: 50,000 checks/month for 12 months at $49 one-time.
          </p>

          <Button1
            asChild
            variant="ghost"
            size="sm"
            className="text-primary hover:bg-primary/10 hover:text-primary h-7 gap-1 px-2.5 text-xs"
          >
            <Link href="/pricing">
              See pricing
              <HiArrowRight className="size-3.5" />
            </Link>
          </Button1>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="absolute right-2 h-7 w-7 rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
