"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { HiArrowRight } from "react-icons/hi2";
import { Button } from "@/components/ui/button";

export default function Announcement4() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="w-full px-4 pt-3">
      <div className="border-primary/25 bg-primary/10 relative isolate mx-auto flex w-full max-w-6xl items-center justify-center overflow-hidden rounded-sm border px-4 py-1.5 tracking-tight">
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-[max(-7rem,calc(50%-52rem))] -z-10 -translate-y-1/2 transform-gpu blur-2xl"
        >
          <div
            style={{
              clipPath:
                "polygon(74.8% 41.9%, 97.2% 73.2%, 100% 34.9%, 92.5% 0.4%, 87.5% 0%, 75% 28.6%, 58.5% 54.6%, 50.1% 56.8%, 46.9% 44%, 48.3% 17.4%, 24.7% 53.9%, 0% 27.9%, 11.9% 74.2%, 24.9% 54.1%, 68.6% 100%, 74.8% 41.9%)",
            }}
            className="from-primary to-primary/60 aspect-[577/310] w-[36rem] bg-gradient-to-r opacity-30"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute top-1/2 left-[max(45rem,calc(50%+8rem))] -z-10 -translate-y-1/2 transform-gpu blur-2xl"
        >
          <div
            style={{
              clipPath:
                "polygon(74.8% 41.9%, 97.2% 73.2%, 100% 34.9%, 92.5% 0.4%, 87.5% 0%, 75% 28.6%, 58.5% 54.6%, 50.1% 56.8%, 46.9% 44%, 48.3% 17.4%, 24.7% 53.9%, 0% 27.9%, 11.9% 74.2%, 24.9% 54.1%, 68.6% 100%, 74.8% 41.9%)",
            }}
            className="from-primary to-primary/60 aspect-[577/310] w-[36rem] bg-gradient-to-r opacity-30"
          />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-2 pr-8 text-xs sm:flex-row sm:gap-3 sm:text-sm">
          <div className="text-foreground flex items-center gap-2 font-medium">
            Petal Founding Pass is open — 50,000 monthly edge checks for $49 one-time.
          </div>

          <div className="group flex items-center gap-3">
            <div className="bg-primary hidden size-1 rounded-full sm:block" />
            <Button
              asChild
              size="sm"
              className="h-7 rounded-sm border border-white/20 bg-white/10 px-3 text-xs text-white hover:bg-white/20"
            >
              <Link href="/pricing">
                Claim Pass
                <HiArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="text-foreground hover:text-foreground/70 absolute right-2 h-7 w-7 rounded-lg hover:bg-transparent"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
