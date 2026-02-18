"use client";

import { cn } from "@/lib/utils";
import React from "react";

interface HighlightedTextProps {
  text: string;
  highlights?: string | string[];
  highlightClassName?: string;
  className?: string;
  variant?: 'default' | 'ghost' | 'accent';
  byAsterisks?: boolean;
}

/**
 * A component that highlights specific words or phrases within a text body.
 * Match is case-insensitive and handles multiple highlights or markdown asterisks.
 */
export const HighlightedText: React.FC<HighlightedTextProps> = ({
  text,
  highlights = [],
  highlightClassName,
  className,
  variant = 'default',
  byAsterisks = false,
}) => {
  if (!text) return null;

  let parts: string[] = [];
  let regex: RegExp;

  if (byAsterisks) {
    regex = /\*\*(.*?)\*\*/g;
    parts = text.split(regex);
  } else {
    const highlightList = Array.isArray(highlights) ? highlights : [highlights];
    const escapedHighlights = highlightList
      .filter(h => h.trim().length > 0)
      .map(h => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    if (escapedHighlights.length === 0) {
      return <span className={className}>{text}</span>;
    }

    regex = new RegExp(`(${escapedHighlights.join("|")})`, "gi");
    parts = text.split(regex);
  }

  const variantClasses = {
    default: "font-bold text-foreground decoration-primary/30 underline-offset-2",
    ghost: "font-bold text-foreground",
    accent: "font-bold text-primary px-1 rounded-sm bg-primary-subtle"
  };

  return (
    <span className={cn("inline", className)}>
      {parts.map((part, i) => {
        // If splitting by asterisks, odd indices are the captured groups (the words to highlight)
        // If splitting by fixed highlights, we need to test if the part matches the regex
        const shouldHighlight = byAsterisks ? i % 2 === 1 : regex.test(part);
        
        if (!byAsterisks) regex.lastIndex = 0; // Reset for fixed highlights

        if (shouldHighlight) {
          return (
            <strong
              key={i}
              className={cn(
                variantClasses[variant],
                highlightClassName
              )}
            >
              {part}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};
