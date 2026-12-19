"use client";

import { FaTrashAlt } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button11Props {
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
}

const Button11 = ({
  label = "Delete",
  onClick,
  disabled,
  className,
  size = "sm",
}: Button11Props) => {
  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "border-destructive/60! bg-destructive/10 text-destructive! hover:bg-destructive/20! hover:text-red-300! focus-visible:ring-destructive/40 gap-1.5",
        className,
      )}
    >
      <FaTrashAlt className="size-3.5" />
      {label}
    </Button>
  );
};

export default Button11;
