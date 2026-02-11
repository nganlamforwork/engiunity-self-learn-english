"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) => {
  return (
    <div className={cn(
      "flex min-h-[350px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border/50 bg-secondary/5 p-8 text-center animate-in fade-in zoom-in duration-500",
      className
    )}>
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary/30 text-muted-foreground shadow-inner">
        <Icon size={40} strokeWidth={1.5} />
      </div>
      <h3 className="mb-2 text-xl font-bold font-raleway tracking-tight text-foreground">{title}</h3>
      <p className="mb-8 max-w-sm text-muted-foreground font-medium leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="gap-2 px-8 rounded-xl shadow-lg shadow-primary/20">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
