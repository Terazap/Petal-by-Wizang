"use client";

import { BiSolidZap } from "react-icons/bi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button10Props {
  label?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
}

const gradientClasses =
  "bg-transparent bg-gradient-to-r from-sky-600 via-sky-400 to-sky-600 [background-size:200%_auto] [background-position:0%_center] text-white transition-[background-position] duration-500 ease-out hover:bg-transparent hover:[background-position:100%_center] focus-visible:ring-sky-400/40";

const Button10 = ({
  label = "Upgrade",
  href,
  onClick,
  className,
  size,
}: Button10Props) => {
  if (href) {
    return (
      <Button asChild size={size} className={cn(gradientClasses, className)}>
        <a href={href}>
          {label} <BiSolidZap className="size-4" />
        </a>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size={size}
      onClick={onClick}
      className={cn(gradientClasses, className)}
    >
      {label} <BiSolidZap className="size-4" />
    </Button>
  );
};

export default Button10;
