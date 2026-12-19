"use client";

import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface Pagination14Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination14 = ({
  page,
  totalPages,
  onPageChange,
  className,
}: Pagination14Props) => {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const isFirst = safePage <= 1;
  const isLast = safePage >= safeTotal;

  function go(next: number, e?: React.MouseEvent) {
    e?.preventDefault();
    const clamped = Math.min(Math.max(1, next), safeTotal);
    if (clamped !== safePage) onPageChange(clamped);
  }

  return (
    <Pagination className={cn("py-2", className)}>
      <PaginationContent className="mx-auto w-fit gap-1.5 rounded-2xl border border-white/10 bg-[#141418] p-1.5 max-sm:flex-wrap max-sm:justify-center">
        <PaginationItem>
          <PaginationLink
            href="#sandbox"
            aria-label="First page"
            size="icon"
            aria-disabled={isFirst}
            onClick={(e) => go(1, e)}
            className={cn(
              "rounded-xl border-none bg-black/50 text-zinc-200 transition-colors hover:bg-white/10 hover:text-white",
              isFirst && "pointer-events-none opacity-40",
            )}
          >
            <IconChevronsLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#sandbox"
            aria-label="Previous page"
            size="icon"
            aria-disabled={isFirst}
            onClick={(e) => go(safePage - 1, e)}
            className={cn(
              "rounded-xl border-none text-zinc-200 transition-colors hover:bg-white/10 hover:text-white",
              isFirst && "pointer-events-none opacity-40",
            )}
          >
            <IconChevronLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>

        <PaginationItem className="mx-1 flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-3 whitespace-nowrap">
          <span className="shrink-0 text-[10px] font-semibold tracking-tight text-zinc-400 uppercase">
            Page
          </span>
          <Select
            value={String(safePage)}
            onValueChange={(val) => onPageChange(Number(val))}
          >
            <SelectTrigger
              className="h-7 w-fit min-w-[40px] border-none bg-transparent px-0 font-semibold text-white shadow-none focus:ring-0 hover:bg-transparent"
              aria-label="Choose page"
            >
              <SelectValue placeholder="1" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-white/15 bg-[#141418] text-white shadow-xl">
              {Array.from({ length: safeTotal }, (_, i) => i + 1).map((p) => (
                <SelectItem key={p} value={String(p)} className="rounded-lg">
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="shrink-0 text-[10px] font-semibold text-zinc-400">
            / {safeTotal}
          </span>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink
            href="#sandbox"
            aria-label="Next page"
            size="icon"
            aria-disabled={isLast}
            onClick={(e) => go(safePage + 1, e)}
            className={cn(
              "rounded-xl border-none text-zinc-200 transition-colors hover:bg-white/10 hover:text-white",
              isLast && "pointer-events-none opacity-40",
            )}
          >
            <IconChevronRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#sandbox"
            aria-label="Last page"
            size="icon"
            aria-disabled={isLast}
            onClick={(e) => go(safeTotal, e)}
            className={cn(
              "rounded-xl border-none bg-black/50 text-zinc-200 transition-colors hover:bg-white/10 hover:text-white",
              isLast && "pointer-events-none opacity-40",
            )}
          >
            <IconChevronsRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination14;
