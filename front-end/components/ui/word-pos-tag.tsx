"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface WordPOSTagProps {
  pos?: string;
  className?: string;
  variant?: "outline" | "solid" | "muted";
}

const posColorMap: Record<string, { bg: string; text: string; border: string }> = {
  noun: { 
    bg: "bg-green-500/10", 
    text: "text-green-600", 
    border: "border-green-200" 
  },
  verb: { 
    bg: "bg-red-500/10", 
    text: "text-red-600", 
    border: "border-red-200" 
  },
  adjective: { 
    bg: "bg-amber-500/10", 
    text: "text-amber-600", 
    border: "border-amber-200" 
  },
  adj: { 
    bg: "bg-amber-500/10", 
    text: "text-amber-600", 
    border: "border-amber-200" 
  },
  adverb: { 
    bg: "bg-emerald-500/10", 
    text: "text-emerald-600", 
    border: "border-emerald-200" 
  },
  adv: { 
    bg: "bg-emerald-500/10", 
    text: "text-emerald-600", 
    border: "border-emerald-200" 
  },
  preposition: { 
    bg: "bg-purple-500/10", 
    text: "text-purple-600", 
    border: "border-purple-200" 
  },
  conjunction: { 
    bg: "bg-pink-500/10", 
    text: "text-pink-600", 
    border: "border-pink-200" 
  },
  pronoun: { 
    bg: "bg-primary/10", 
    text: "text-primary", 
    border: "border-primary" 
  },
};

export const WordPOSTag: React.FC<WordPOSTagProps> = ({ 
  pos, 
  className,
  variant = "solid"
}) => {
  if (!pos) return null;

  const normalizedPos = pos.toLowerCase().trim();
  const colors = posColorMap[normalizedPos] || { 
    bg: "bg-secondary/50", 
    text: "text-muted-foreground", 
    border: "border-border" 
  };

  return (
    <span 
      className={cn(
        "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider transition-colors",
        variant === "solid" && cn(colors.bg, colors.text),
        variant === "muted" && "text-muted-foreground italic font-medium pt-1 lowercase normal-case",
        variant === "outline" && cn("border", colors.border, colors.text),
        className
      )}
    >
      {pos}
    </span>
  );
};
