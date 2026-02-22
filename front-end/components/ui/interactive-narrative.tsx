"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { cn } from '@/lib/utils';
import { WordEntry } from '@/types/vocab';
import React from 'react';

interface InteractiveNarrativeProps {
  text: string;
  words?: WordEntry[];
  className?: string;
  variant?: 'interactive' | 'simple';
}

export const InteractiveNarrative: React.FC<InteractiveNarrativeProps> = ({ 
  text, 
  words = [], 
  className,
  variant = 'interactive'
}) => {
  if (!text) return null;

  // Match anything between double asterisks: **word**
  // Use a more robust split to handle potential edge cases with the first parts
  const regex = /(\*\*.*?\*\*)/g;
  const parts = text.split(regex);

  // Create a map for quick word lookup (case-insensitive)
  const wordMap = new Map<string, WordEntry>();
  words.forEach(w => {
    wordMap.set(w.word.toLowerCase(), w);
  });

  return (
    <div className={cn("prose prose-slate dark:prose-invert max-w-none", className)}>
      <div className={cn(
        "whitespace-pre-wrap text-foreground/90 text-justify",
        variant === 'interactive' ? "text-base leading-8" : "text-sm leading-8"
      )}>
        {parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            const displayPart = part.replace(/\*\*/g, '').trim();
            const cleanPart = displayPart.toLowerCase();
            
            // 1. Try exact match
            let wordData = variant === 'interactive' ? wordMap.get(cleanPart) : null;
            
            // 2. Fallback: fuzzy match for plurals or variants (e.g., "algorithms" -> "algorithm")
            if (!wordData && variant === 'interactive') {
              wordData = words.find(w => {
                const baseWord = w.word.toLowerCase();
                // Check if current part starts with base word and is just slightly longer (e.g., +s, +es, +ed)
                return cleanPart.startsWith(baseWord) && (cleanPart.length - baseWord.length) <= 3;
              }) || null;
            }
            
            const highlightClass = "inline-block px-1.5 py-0 mx-0.5 rounded-md bg-primary-subtle text-primary font-bold transition-colors leading-normal";
            
            if (!wordData || variant === 'simple') {
              return (
                <span 
                  key={i} 
                  className={cn(highlightClass, "cursor-default")}
                >
                  {displayPart}
                </span>
              );
            }
 
            return (
              <HoverCard key={i} openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <span 
                    className={cn(highlightClass, "cursor-help hover:bg-primary/20")}
                  >
                    {displayPart}
                  </span>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4" side="top" align="start">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-bold text-primary capitalize">{wordData.word}</h4>
                        <WordPOSTag pos={wordData.pos} />
                        <WordTranscription transcription={wordData.transliteration} size="sm" />
                        <TTSButton text={wordData.word} size={14} />
                    </div>

                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-0.5 dark:bg-primary/50 dark:text-primary-foreground">V</span>
                        <p className="text-xs font-bold text-foreground">
                          {wordData.definition.vi}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted dark:text-muted-foreground/80">E</span>
                        <p className="text-xs text-muted-foreground font-medium italic line-clamp-3 text-start">
                          {wordData.definition.en}
                        </p>
                      </div>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            );
          }
          return part;
        })}
      </div>
    </div>
  );
};
