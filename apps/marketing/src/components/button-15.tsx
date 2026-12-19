"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { IoCopy } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button15Props {
  url: string;
  className?: string;
  onCopy?: () => void;
  copyLabel?: string;
}

const Button15 = ({
  url,
  className,
  onCopy,
  copyLabel = "Copy URL",
}: Button15Props) => {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  return (
    <div
      className={cn(
        "flex h-12 w-full max-w-xl items-center justify-between gap-2 overflow-hidden rounded-lg border border-white/15 bg-black/50 pl-3 pr-1",
        className,
      )}
    >
      <p
        title={url}
        className="min-w-0 flex-1 truncate font-mono text-sm text-zinc-300 select-all"
      >
        {url}
      </p>
      <Button
        type="button"
        size="icon"
        onClick={() => void handleCopy()}
        aria-label={copied ? "Copied" : copyLabel}
        className="h-9 w-9 shrink-0 rounded-lg bg-blue-600 text-white hover:bg-blue-500 focus-visible:ring-blue-500/40"
      >
        {copied ? <Check className="size-4" /> : <IoCopy className="size-4" />}
        <span className="sr-only">{copied ? "Copied" : copyLabel}</span>
      </Button>
    </div>
  );
};

export default Button15;
