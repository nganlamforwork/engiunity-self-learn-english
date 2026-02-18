"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import React from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: "default" | "card" | "ghost";
  footer?: React.ReactNode;
  className?: string;
  iconClassName?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  variant = "default",
  footer,
  className,
  iconClassName,
}: EmptyStateProps) => {
  const containerVariants = {
    default: "border-2 border-dashed border-border bg-card",
    card: "border bg-card shadow-sm",
    ghost: "border-none bg-transparent shadow-none",
  };

  return (
    <div className={cn(
      "flex flex-col items-center justify-center rounded-3xl p-8 text-center animate-in fade-in zoom-in duration-500",
      containerVariants[variant],
      className
    )}>
      <div className={cn(
        "mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-card text-muted-foreground shadow-inner shrink-0",
        iconClassName
      )}>
        <Icon size={40} strokeWidth={1.5} />
      </div>
      <h3 className="mb-2 text-xl font-bold font-raleway tracking-tight text-foreground">{title}</h3>
      <p className="mb-8 max-w-sm text-muted-foreground font-medium leading-relaxed">
        {description}
      </p>
      
      {footer ? (
        <div className="flex items-center gap-3">
          {footer}
        </div>
      ) : actionLabel && onAction ? (
        <Button onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};
