"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { FileText, Sparkles, Upload, type LucideIcon } from "lucide-react";

export type SourceVariant = "system" | "ai" | "user";

const SOURCE_STYLES: Record<
  SourceVariant,
  { className: string; icon: LucideIcon; defaultLabel: string }
> = {
  system: {
    className: "text-muted-foreground bg-muted/50 border-muted/50 dark:bg-muted/30 dark:border-muted/50",
    icon: FileText,
    defaultLabel: "System",
  },
  ai: {
    className: "text-info bg-info/10 border-info/20 dark:bg-info/10 dark:border-info/30",
    icon: Sparkles,
    defaultLabel: "AI Generated",
  },
  user: {
    className: "text-success bg-success/10 border-success/20 dark:bg-success/10 dark:border-success/30",
    icon: Upload,
    defaultLabel: "User",
  },
};

export interface SourceBadgeProps {
  variant: SourceVariant;
  label?: string;
  showIcon?: boolean;
  className?: string;
  size?: "xs" | "sm" | "default";
}

export function SourceBadge({
  variant,
  label,
  showIcon = true,
  className,
  size = "default",
}: SourceBadgeProps) {
  const config = SOURCE_STYLES[variant];
  const Icon = config.icon;
  const displayLabel = label ?? config.defaultLabel;

  return (
    <Badge
      variant="secondary"
      size={size}
      className={cn(config.className, "gap-1.5 border font-medium", className)}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      <span>{displayLabel}</span>
    </Badge>
  );
}
