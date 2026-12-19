import { FaBan } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Button5Props {
  label?: string;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
}

const Button5 = ({ label = "Enter an email", className, size }: Button5Props) => {
  return (
    <Button disabled size={size} className={cn("gap-2", className)}>
      <FaBan className="size-3.5" />
      {label}
    </Button>
  );
};

export default Button5;
