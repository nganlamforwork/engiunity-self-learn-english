"use client";

import { getCEFRFromIELTSBand } from '@/lib/constants/ielts-mapping';
import { getCEFRCode, getCEFRFullLabel, getCEFRLabel } from '@/lib/constants/vocab';
import { cn } from '@/lib/utils';
import React from 'react';

/** CEFR-based colors for badges (by level/score). Used for both CEFR and IELTS display. */
export const cefrLevelColors: Record<string, string> = {
  'A1': 'bg-cyan-subtle text-cyan border-cyan',
  'A2': 'bg-info-subtle text-info border-info',
  'B1': 'bg-warning-subtle text-warning border-warning',
  'B2': 'bg-warning-subtle text-warning border-warning',
  'C1': 'bg-success-subtle text-success border-success',
  'C2': 'bg-pink-subtle text-pink border-pink',
};

interface CEFRBadgeProps {
  /** CEFR level (code or label) when showing CEFR-only badge */
  level?: string;
  /** IELTS band score: shows "Band X.X" and uses CEFR color from IELTS→CEFR mapping */
  ieltsBand?: number;
  /** Optional increment to show e.g. "(+1.0)" next to band */
  targetBandIncrement?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Only when level is used: 'code' | 'label' | 'full' */
  mode?: 'code' | 'label' | 'full';
  /** When true (default for IELTS), use rounded-full; else rounded-md */
  rounded?: 'full' | 'md';
}

export const CEFRBadge: React.FC<CEFRBadgeProps> = ({
  level,
  ieltsBand,
  targetBandIncrement,
  className,
  size = 'md',
  mode = 'code',
  rounded,
}) => {
  const isIelts = ieltsBand != null;
  const cefrCode = isIelts ? getCEFRFromIELTSBand(ieltsBand) : getCEFRCode(level);
  const colorClass = cefrLevelColors[cefrCode] || 'bg-secondary text-secondary-foreground border-border';

  const displayText = isIelts
    ? undefined
    : (mode === 'full' ? getCEFRFullLabel(level) : (mode === 'label' ? getCEFRLabel(level) : cefrCode));

  const sizeClass =
    size === 'sm' ? 'text-xs px-1.5 py-0' :
    size === 'md' ? (isIelts ? 'text-xs px-2.5 py-1' : 'text-xs px-2 py-0.5') :
    'text-sm px-3 py-1';

  const roundedClass = rounded ?? (isIelts ? 'rounded-full' : 'rounded-md');
  const roundedStyle = roundedClass === 'full' ? 'rounded-full' : 'rounded-md';

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-bold border transition-colors whitespace-nowrap',
        sizeClass,
        roundedStyle,
        colorClass,
        className
      )}
    >
      {isIelts ? (
        <>
          Band {ieltsBand.toFixed(1)}
          {targetBandIncrement != null && targetBandIncrement > 0 && (
            <span className="ml-1 opacity-80 font-medium">
              (+{targetBandIncrement.toFixed(1)})
            </span>
          )}
        </>
      ) : (
        displayText
      )}
    </span>
  );
};
