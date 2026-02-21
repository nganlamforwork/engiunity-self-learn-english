import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-95 hover:shadow-md",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground dark:border-white/10 dark:hover:bg-white/5",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-sm",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-white/5",
        link: "text-primary underline-offset-4 hover:underline p-0 hover:shadow-none hover:bg-transparent hover:italic transition-all duration-300",
        brandPrimary:
          "bg-brand-primary text-brand-primary-foreground hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20",
        brandSecondary:
          "bg-brand-secondary text-brand-secondary-foreground hover:bg-brand-secondary/90 shadow-lg shadow-brand-secondary/20",
        brandAccent:
          "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/90 dark:bg-slate-800/50 dark:border dark:border-white/10 dark:hover:bg-slate-800/80 shadow-sm",
        success:
          "bg-success text-success-foreground hover:bg-success/90 shadow-sm",
        warning:
          "bg-warning text-warning-foreground hover:bg-warning/90 shadow-sm",
        info:
          "bg-info text-info-foreground hover:bg-info/90 shadow-sm",
        glass:
          "bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 shadow-xl",
        active:
          "bg-primary-subtle text-primary border border-primary/20 dark:bg-primary/20 dark:text-primary-foreground shadow-sm",
      },
      size: {
        default: "h-10 rounded-lg px-4 text-sm",
        xs: "h-7 rounded-md px-2 text-xs",
        sm: "h-10 rounded-lg px-4 text-sm",
        md: "h-12 rounded-lg px-8 text-base",
        lg: "h-14 rounded-xl px-8 text-lg font-bold",
        icon: "h-10 w-10 rounded-lg",
        link: "px-0 py-0"
      },
      mode: {
        solid: "",
        subtle: "shadow-none",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        mode: "subtle",
        className: "bg-primary-subtle text-primary border border-primary/20 hover:bg-primary/20",
      },
      {
        variant: "brandPrimary",
        mode: "subtle",
        className: "bg-primary-subtle text-primary border border-primary/20 hover:bg-primary/20",
      },
      {
        variant: "success",
        mode: "subtle",
        className: "bg-success-subtle text-success border border-success/20 hover:bg-success/20 hover:text-success-foreground",
      },
      {
        variant: "warning",
        mode: "subtle",
        className: "bg-warning-subtle text-warning border border-warning/20 hover:bg-warning/20 hover:text-warning-foreground",
      },
      {
        variant: "info",
        mode: "subtle",
        className: "bg-info-subtle text-info border border-info/20 hover:bg-info/20 hover:text-info-foreground",
      },
      {
        variant: "destructive",
        mode: "subtle",
        className: "bg-destructive-subtle text-destructive border border-destructive/20 hover:bg-destructive/20 hover:text-destructive-foreground",
      },
      {
        variant: "secondary",
        mode: "subtle",
        className: "bg-secondary/50 text-secondary-foreground border border-secondary/20 hover:bg-secondary/80",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      mode: "solid",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      mode,
      asChild = false,
      isLoading = false,
      startIcon,
      endIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, mode, className }))}
          ref={ref}
          disabled={isLoading || disabled}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, mode, className }))}
        ref={ref}
        disabled={isLoading || disabled}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {!isLoading && startIcon && <span >{startIcon}</span>}
        {children}
        {!isLoading && endIcon && <span>{endIcon}</span>}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
