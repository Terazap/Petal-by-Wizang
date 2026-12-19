"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button9Props {
  label?: string;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
}

const Button9 = ({ label = "Checking", className, size }: Button9Props) => {
  return (
    <Button
      disabled
      size={size}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <span>{label}</span>

      <span className="flex translate-y-[2px] gap-[2px]">
        <span className="size-1 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
        <span className="size-1 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
        <span className="size-1 animate-bounce rounded-full bg-current [animation-delay:0s]" />
      </span>
    </Button>
  );
};

export default Button9;
