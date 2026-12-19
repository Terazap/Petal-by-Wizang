"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

export interface Pagination11Props {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  prevText?: string;
  nextText?: string;
  className?: string;
}

const Pagination11 = ({
  currentStep,
  totalSteps,
  onStepChange,
  prevText = "Previous",
  nextText = "Next Step",
  className,
}: Pagination11Props) => {
  const isFirst = currentStep <= 1;
  const isLast = currentStep >= totalSteps;

  return (
    <Pagination className={className}>
      <PaginationContent className="w-full justify-between gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-2.5 py-2">
        <PaginationItem>
          <PaginationPrevious
            href="#how-it-works"
            text={prevText}
            aria-disabled={isFirst}
            onClick={(e) => {
              e.preventDefault();
              if (!isFirst) onStepChange(currentStep - 1);
            }}
            className={cn(
              "rounded-xl border border-white/15 px-5 text-zinc-200 transition-colors hover:bg-white/10 hover:text-white",
              isFirst && "pointer-events-none opacity-40",
            )}
          />
        </PaginationItem>

        <PaginationItem className="text-xs font-medium text-zinc-400">
          Step {currentStep} of {totalSteps}
        </PaginationItem>

        <PaginationItem>
          <PaginationNext
            href="#how-it-works"
            text={isLast ? "Done" : nextText}
            aria-disabled={isLast}
            onClick={(e) => {
              e.preventDefault();
              if (!isLast) onStepChange(currentStep + 1);
            }}
            className={cn(
              "rounded-xl border border-primary/40 px-5 text-primary transition-colors hover:bg-primary/10 hover:text-primary",
              isLast && "pointer-events-none opacity-40",
            )}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination11;
