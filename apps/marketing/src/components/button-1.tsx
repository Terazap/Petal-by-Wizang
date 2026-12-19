import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button1Props extends React.ComponentProps<typeof Button> {
  children?: React.ReactNode;
}

const Button1 = ({
  children = "Get started",
  variant = "default",
  className,
  ...props
}: Button1Props) => {
  return (
    <Button variant={variant} className={cn("font-semibold", className)} {...props}>
      {children}
    </Button>
  );
};

export default Button1;
