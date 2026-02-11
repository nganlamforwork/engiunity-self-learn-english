"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HighlightedTextProps {
  text: string;
  highlights: string | string[];
  highlightClassName?: string;
  className?: string;
}

/**
 * A component that highlights specific words or phrases within a text body.
 * Match is case-insensitive and handles multiple highlights.
 */
export const HighlightedText: React.FC<HighlightedTextProps> = ({
  text,
  highlights,
  highlightClassName,
  className,
}) => {
  if (!highlights || (Array.isArray(highlights) && highlights.length === 0)) {
    return <span className={className}>{text}</span>;
  }

  const highlightList = Array.isArray(highlights) ? highlights : [highlights];
  
  // Escape special characters in highlights for regex
  const escapedHighlights = highlightList
    .filter(h => h.trim().length > 0)
    .map(h => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (escapedHighlights.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Create a regex to match any of the highlights, case-insensitive
  const regex = new RegExp(`(${escapedHighlights.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        const isMatch = regex.test(part);
        // Reset regex index because of 'g' flag and repeated test()
        regex.lastIndex = 0;

        if (isMatch) {
          return (
            <strong
              key={i}
              className={cn(
                "font-bold text-foreground decoration-primary/30 underline-offset-2",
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
