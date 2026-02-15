"use client";

import { getCEFRCode, getCEFRFullLabel, getCEFRLabel } from '@/lib/constants/vocab';
import { cn } from '@/lib/utils';
import React from 'react';

interface CEFRBadgeProps {
  level: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  mode?: 'code' | 'label' | 'full';
}

const levelColors: Record<string, string> = {
  'A1': 'bg-cyan-500/10 text-cyan-600 border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-400 dark:border-cyan-900/30',
  'A2': 'bg-info/10 text-info border-info/20 dark:bg-info/20 dark:text-info/40 dark:border-info/30',
  'B1': 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30',
  'B2': 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30',
  'C1': 'bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30',
  'C2': 'bg-rose-500/10 text-rose-600 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-900/30',
};

export const CEFRBadge: React.FC<CEFRBadgeProps> = ({ 
  level, 
  className,
  size = 'md',
  mode = 'code'
}) => {
  const code = getCEFRCode(level);
  const colorClass = levelColors[code] || 'bg-secondary text-secondary-foreground border-border';

  const displayText = mode === 'full' 
    ? getCEFRFullLabel(level) 
    : (mode === 'label' ? getCEFRLabel(level) : code);

  return (
    <span className={cn(
      "inline-flex items-center justify-center font-bold border rounded-md transition-colors whitespace-nowrap",
      size === 'sm' && "text-xs px-1.5 py-0",
      size === 'md' && "text-xs px-2 py-0.5",
      size === 'lg' && "text-sm px-3 py-1",
      colorClass,
      className
    )}>
      {displayText}
    </span>
  );
};
