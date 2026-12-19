"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Button1 from "@/components/button-1";

export default function ErrorPage() {
  return (
    <div className="flex min-h-[75vh] w-full flex-col items-center justify-center bg-[#101010] px-4 py-20 text-center">
      <div className="max-w-lg space-y-6 rounded-2xl border border-white/10 bg-[#141418] p-8 sm:p-10">
        <p className="font-mono text-sm font-medium text-primary">404</p>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Page not found</h1>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            The page you opened does not exist or may have moved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button1 asChild className="h-10 rounded-xl px-5">
            <Link href="/">
              <ArrowLeft className="mr-1.5 size-4" />
              Back to home
            </Link>
          </Button1>
          <Button1
            type="button"
            variant="outline"
            onClick={() => window.location.reload()}
            className="h-10 rounded-xl border-white/15 bg-black/40 px-5 font-medium text-white hover:bg-white/10"
          >
            Try again
          </Button1>
        </div>
      </div>
    </div>
  );
}
