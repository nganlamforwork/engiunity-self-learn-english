"use client";

import { cn } from "@/lib/utils";
import React from "react";

interface WordTranscriptionProps {
  transcription?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const WordTranscription: React.FC<WordTranscriptionProps> = ({ 
  transcription, 
  className,
  size = "md"
}) => {
  if (!transcription) return null;

  // Ensure it has slashes if it doesn't already
  const formatted = transcription.startsWith("/") && transcription.endsWith("/") 
    ? transcription 
    : `/${transcription}/`;

  return (
    <span 
      className={cn(
        "font-mono text-muted-foreground bg-secondary rounded transition-all",
        size === "sm" && "text-xs px-1",
        size === "md" && "text-xs px-1.5 py-0.5",
        size === "lg" && "text-sm px-2 py-1",
        className
      )}
    >
      {formatted}
    </span>
  );
};
