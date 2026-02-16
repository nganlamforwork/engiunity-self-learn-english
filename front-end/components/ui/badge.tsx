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
        // Specific colors
        purple:
          "border-transparent bg-purple-500 text-white shadow hover:bg-purple-600",
        pink:
          "border-transparent bg-pink-500 text-white shadow hover:bg-pink-600",
        orange:
          "border-transparent bg-orange-500 text-white shadow hover:bg-orange-600",
        cyan:
          "border-transparent bg-cyan-500 text-white shadow hover:bg-cyan-600",
        lime:
          "border-transparent bg-lime-500 text-white shadow hover:bg-lime-600",
        emerald:
          "border-transparent bg-emerald-500 text-white shadow hover:bg-emerald-600",
        teal:
          "border-transparent bg-teal-500 text-white shadow hover:bg-teal-600",
        indigo:
          "border-transparent bg-indigo-500 text-white shadow hover:bg-indigo-600",
        violet:
          "border-transparent bg-violet-500 text-white shadow hover:bg-violet-600",
        fuchsia:
          "border-transparent bg-fuchsia-500 text-white shadow hover:bg-fuchsia-600",
        rose:
          "border-transparent bg-rose-500 text-white shadow hover:bg-rose-600",
        amber:
          "border-transparent bg-amber-500 text-white shadow hover:bg-amber-600",
        slate:
          "border-transparent bg-slate-500 text-white shadow hover:bg-slate-600",
        stone:
          "border-transparent bg-stone-500 text-white shadow hover:bg-stone-600",
        neutral:
          "border-transparent bg-neutral-500 text-white shadow hover:bg-neutral-600",
        zinc:
          "border-transparent bg-zinc-500 text-white shadow hover:bg-zinc-600",
      },
      rounded: {
        default: "rounded-md",
        full: "rounded-full",
      },
      size: {
        default: "px-2.5 py-0.5 text-xs",
        xs: "px-1 py-0 text-[10px]",
        sm: "px-2.5 py-0.5 text-xs",
        md: "px-2 py-0.5 text-sm",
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
      {
        variant: "purple",
        mode: "subtle",
        className: "bg-purple-500/10 text-purple-500 border-purple-500/20 hover:bg-purple-500/20",
      },
      {
        variant: "pink",
        mode: "subtle",
        className: "bg-pink-500/10 text-pink-500 border-pink-500/20 hover:bg-pink-500/20",
      },
      {
        variant: "orange",
        mode: "subtle",
        className: "bg-orange-500/10 text-orange-500 border-orange-500/20 hover:bg-orange-500/20",
      },
      {
        variant: "cyan",
        mode: "subtle",
        className: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20 hover:bg-cyan-500/20",
      },
      {
        variant: "lime",
        mode: "subtle",
        className: "bg-lime-500/10 text-lime-500 border-lime-500/20 hover:bg-lime-500/20",
      },
      {
        variant: "emerald",
        mode: "subtle",
        className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20",
      },
      {
        variant: "teal",
        mode: "subtle",
        className: "bg-teal-500/10 text-teal-500 border-teal-500/20 hover:bg-teal-500/20",
      },
      {
        variant: "indigo",
        mode: "subtle",
        className: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20 hover:bg-indigo-500/20",
      },
      {
        variant: "violet",
        mode: "subtle",
        className: "bg-violet-500/10 text-violet-500 border-violet-500/20 hover:bg-violet-500/20",
      },
      {
        variant: "fuchsia",
        mode: "subtle",
        className: "bg-fuchsia-500/10 text-fuchsia-500 border-fuchsia-500/20 hover:bg-fuchsia-500/20",
      },
      {
        variant: "rose",
        mode: "subtle",
        className: "bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20",
      },
      {
        variant: "amber",
        mode: "subtle",
        className: "bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20",
      },
      {
        variant: "slate",
        mode: "subtle",
        className: "bg-slate-500/10 text-slate-500 border-slate-500/20 hover:bg-slate-500/20",
      },
      {
        variant: "stone",
        mode: "subtle",
        className: "bg-stone-500/10 text-stone-500 border-stone-500/20 hover:bg-stone-500/20",
      },
      {
        variant: "neutral",
        mode: "subtle",
        className: "bg-neutral-500/10 text-neutral-500 border-neutral-500/20 hover:bg-neutral-500/20",
      },
      {
        variant: "zinc",
        mode: "subtle",
        className: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20 hover:bg-zinc-500/20",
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

function Badge({ className, variant, rounded, size, mode, startIcon, endIcon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, rounded, size, mode }), className)} {...props}>
      {startIcon && <span className="mr-1.5 flex items-center">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-1.5 flex items-center">{endIcon}</span>}
    </div>
  )
}

export { Badge, badgeVariants };

