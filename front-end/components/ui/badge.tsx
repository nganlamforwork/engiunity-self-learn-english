import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
        success:
          "border-transparent bg-success text-success-foreground shadow hover:bg-success/80",
        warning:
          "border-transparent bg-warning text-warning-foreground shadow hover:bg-warning/80",
        info:
          "border-transparent bg-info text-info-foreground shadow hover:bg-info/80",
        brandPrimary:
          "border-transparent bg-brand-primary text-brand-primary-foreground shadow hover:bg-brand-primary/80",
        brandSecondary:
          "border-transparent bg-brand-secondary text-brand-secondary-foreground shadow hover:bg-brand-secondary/80",
      },
      rounded: {
        default: "rounded-md",
        full: "rounded-full",
      },
      size: {
        default: "px-2.5 py-0.5 text-xs",
        sm: "px-1.5 py-0 text-[10px]",
        lg: "px-3 py-1 text-sm",
      },
      mode: {
        solid: "",
        subtle: "shadow-none",
      },
    },
    compoundVariants: [
      {
        variant: "success",
        mode: "subtle",
        className: "bg-success/10 text-success border-success/20 hover:bg-success/20",
      },
      {
        variant: "warning",
        mode: "subtle",
        className: "bg-warning/10 text-warning border-warning/20 hover:bg-warning/20",
      },
      {
        variant: "info",
        mode: "subtle",
        className: "bg-info/10 text-info border-info/20 hover:bg-info/20",
      },
      {
        variant: "brandPrimary",
        mode: "subtle",
        className: "bg-brand-primary/10 text-brand-primary border-brand-primary/20 hover:bg-brand-primary/20",
      },
      {
        variant: "brandSecondary",
        mode: "subtle",
        className: "bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20 hover:bg-brand-secondary/20",
      },
      {
        variant: "destructive",
        mode: "subtle",
        className: "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20",
      },
    ],
    defaultVariants: {
      variant: "default",
      rounded: "default",
      mode: "solid",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

function Badge({ className, variant, rounded, mode, startIcon, endIcon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, rounded, mode }), className)} {...props}>
      {startIcon && <span className="mr-1.5 flex items-center">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-1.5 flex items-center">{endIcon}</span>}
    </div>
  )
}

export { Badge, badgeVariants };

