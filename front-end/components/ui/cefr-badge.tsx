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
  'A2': 'bg-blue-500/10 text-blue-600 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-900/30',
  'B1': 'bg-amber-500/10 text-amber-600 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-900/30',
  'B2': 'bg-orange-500/10 text-orange-600 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-900/30',
  'C1': 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-900/30',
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
