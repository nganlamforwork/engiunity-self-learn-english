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
        className: "bg-success-subtle text-success border-transparent hover:brightness-95 hover:bg-success-subtle",
      },
      {
        variant: "warning",
        mode: "subtle",
        className: "bg-warning-subtle text-warning border-transparent hover:brightness-95 hover:bg-warning-subtle",
      },
      {
        variant: "info",
        mode: "subtle",
        className: "bg-info-subtle text-info border-transparent hover:brightness-95 hover:bg-info-subtle",
      },
      {
        variant: "brandPrimary",
        mode: "subtle",
        className: "bg-brand-primary/10 text-brand-primary border-transparent hover:brightness-95 hover:bg-brand-primary/10",
      },
      {
        variant: "brandSecondary",
        mode: "subtle",
        className: "bg-brand-secondary/10 text-brand-secondary border-transparent hover:brightness-95 hover:bg-brand-secondary/10",
      },
      {
        variant: "destructive",
        mode: "subtle",
        className: "bg-destructive-subtle text-destructive border-transparent hover:brightness-95 hover:bg-destructive-subtle",
      },
      {
        variant: "purple",
        mode: "subtle",
        className: "bg-purple-subtle text-purple border-transparent hover:brightness-95 hover:bg-purple-subtle",
      },
      {
        variant: "pink",
        mode: "subtle",
        className: "bg-pink-subtle text-pink border-transparent hover:brightness-95 hover:bg-pink-subtle",
      },
      {
        variant: "orange",
        mode: "subtle",
        className: "bg-orange-subtle text-orange border-transparent hover:brightness-95 hover:bg-orange-subtle",
      },
      {
        variant: "cyan",
        mode: "subtle",
        className: "bg-cyan-subtle text-cyan border-transparent hover:brightness-95 hover:bg-cyan-subtle",
      },
      {
        variant: "lime",
        mode: "subtle",
        className: "bg-lime-subtle text-lime border-transparent hover:brightness-95 hover:bg-lime-subtle",
      },
      {
        variant: "emerald",
        mode: "subtle",
        className: "bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border-transparent hover:bg-emerald-200 dark:hover:bg-emerald-900",
      },
      {
        variant: "teal",
        mode: "subtle",
        className: "bg-teal-subtle text-teal border-transparent hover:brightness-95 hover:bg-teal-subtle",
      },
      {
        variant: "indigo",
        mode: "subtle",
        className: "bg-indigo-subtle text-indigo border-transparent hover:brightness-95 hover:bg-indigo-subtle",
      },
      {
        variant: "violet",
        mode: "subtle",
        className: "bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 border-transparent hover:bg-violet-200 dark:hover:bg-violet-900",
      },
      {
        variant: "fuchsia",
        mode: "subtle",
        className: "bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-600 dark:text-fuchsia-400 border-transparent hover:bg-fuchsia-200 dark:hover:bg-fuchsia-900",
      },
      {
        variant: "rose",
        mode: "subtle",
        className: "bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 border-transparent hover:bg-rose-200 dark:hover:bg-rose-900",
      },
      {
        variant: "amber",
        mode: "subtle",
        className: "bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border-transparent hover:bg-amber-200 dark:hover:bg-amber-900",
      },
      {
        variant: "slate",
        mode: "subtle",
        className: "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800",
      },
      {
        variant: "stone",
        mode: "subtle",
        className: "bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-transparent hover:bg-stone-200 dark:hover:bg-stone-800",
      },
      {
        variant: "neutral",
        mode: "subtle",
        className: "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-transparent hover:bg-neutral-200 dark:hover:bg-neutral-800",
      },
      {
        variant: "zinc",
        mode: "subtle",
        className: "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-800",
      },
      {
        variant: "default",
        mode: "subtle",
        className: "bg-primary-subtle text-primary border-transparent hover:brightness-95 hover:bg-primary-subtle",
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

