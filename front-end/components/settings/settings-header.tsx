"use client";

import { LucideIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getPaletteStyles, PaletteColorType } from "@/lib/palette-colors";

interface SettingsHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  palette?: PaletteColorType;
  children?: React.ReactNode;
  className?: string;
  showSeparator?: boolean;
}

export function SettingsHeader({
  title,
  description,
  icon: Icon,
  palette = 'primary',
  children,
  className,
  showSeparator = false,
}: SettingsHeaderProps) {
  const styles = getPaletteStyles(palette);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold flex items-center gap-2 tracking-tight">
            {Icon && <Icon className={cn("h-5 w-5", styles.icon)} />}
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {children && (
          <div className="flex items-center gap-2 shrink-0">
            {children}
          </div>
        )}
      </div>
      {showSeparator && <Separator />}
    </div>
  );
}
