"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import React from "react";

const wordPOSTagVariants = cva(
  "font-bold rounded uppercase tracking-wider transition-colors inline-flex items-center justify-center",
  {
    variants: {
      variant: {
        solid: "",
        outline: "border",
        muted: "text-muted-foreground italic font-medium lowercase normal-case bg-transparent",
      },
      size: {
        sm: "text-[10px] px-1 py-0",
        md: "text-xs px-1.5 py-0.5",
        lg: "text-sm px-2 py-1",
      },
      type: {
        noun: "bg-green-500/10 text-green-600 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-900/30",
        n: "bg-green-500/10 text-green-600 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-900/30",
        verb: "bg-red-500/10 text-red-600 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-900/30",
        v: "bg-red-500/10 text-red-600 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-900/30",
        adjective: "bg-amber-500/10 text-amber-600 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-900/30",
        adj: "bg-amber-500/10 text-amber-600 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-900/30",
        adverb: "bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-900/30",
        adv: "bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-900/30",
        preposition: "bg-purple-500/10 text-purple-600 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-900/30",
        conjunction: "bg-pink-500/10 text-pink-600 border-pink-200 dark:bg-pink-500/20 dark:text-pink-400 dark:border-pink-900/30",
        pronoun: "bg-primary-subtle text-primary border-primary/20 dark:bg-primary/20 dark:text-primary-foreground dark:border-primary/30",
        default: "bg-secondary text-secondary-foreground border-border dark:bg-secondary/50 dark:text-muted-foreground",
      }
    },
    defaultVariants: {
      variant: "solid",
      size: "md",
      type: "default",
    },
  }
);

interface WordPOSTagProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof wordPOSTagVariants> {
  pos?: string;
}

export const WordPOSTag: React.FC<WordPOSTagProps> = ({ 
  pos, 
  className,
  variant,
  size,
  ...props
}) => {
  if (!pos) return null;

  const normalizedPos = pos.toLowerCase().trim() as any;
  const posType = ["noun", "n", "verb", "v", "adjective", "adj", "adverb", "adv", "preposition", "conjunction", "pronoun"].includes(normalizedPos) 
    ? normalizedPos 
    : "default";

  return (
    <span 
      className={cn(wordPOSTagVariants({ variant, size, type: posType }), className)}
      {...props}
    >
      {pos}
    </span>
  );
};
