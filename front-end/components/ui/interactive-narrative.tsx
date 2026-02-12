"use client";

import React from 'react';
import { WordEntry } from '@/types/vocab';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { TTSButton } from '@/components/ui/tts-button';
import { cn } from '@/lib/utils';

interface InteractiveNarrativeProps {
  text: string;
  words?: WordEntry[];
  className?: string;
}

export const InteractiveNarrative: React.FC<InteractiveNarrativeProps> = ({ 
  text, 
  words = [], 
  className 
}) => {
  if (!text) return null;

  // Match anything between double asterisks: **word**
  const regex = /\*\*(.*?)\*\*/g;
  const parts = text.split(regex);

  // Create a map for quick word lookup (case-insensitive)
  const wordMap = new Map<string, WordEntry>();
  words.forEach(w => {
    wordMap.set(w.word.toLowerCase(), w);
  });

  return (
    <div className={cn("prose prose-slate dark:prose-invert max-w-none", className)}>
      <div className="whitespace-pre-wrap text-base leading-8 text-foreground/90 text-justify">
        {parts.map((part, i) => {
          // Every odd index in the split array (with capturing group) is our match
          if (i % 2 === 1) {
            const wordData = wordMap.get(part.toLowerCase());
            
            if (!wordData) {
              return (
                <span 
                  key={i} 
                  className="inline-block px-1.5 py-0 mx-0.5 rounded bg-primary/10 text-primary border-b-2 border-primary/30 font-bold dark:bg-primary/20 dark:text-primary-foreground leading-normal"
                >
                  {part}
                </span>
              );
            }

            return (
              <HoverCard key={i} openDelay={200} closeDelay={100}>
                <HoverCardTrigger asChild>
                  <span 
                    className="inline-block px-1.5 py-0 mx-0.5 rounded bg-primary/10 text-primary border-b-2 border-primary/30 font-bold dark:bg-primary/20 dark:text-primary-foreground leading-normal cursor-help transition-colors hover:bg-primary/20 dark:hover:bg-primary/30"
                  >
                    {part}
                  </span>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 p-4 border-border/50 bg-popover text-start text-popover-foreground dark:border-border/30 dark:bg-muted/95 dark:backdrop-blur-sm shadow-lg" side="top" align="start">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h4 className="text-base font-bold text-primary capitalize dark:text-primary-foreground shrink-0">{wordData.word}</h4>
                        <WordPOSTag pos={wordData.pos} />
                        <WordTranscription transcription={wordData.transliteration} size="sm" />
                        <TTSButton text={wordData.word} size={10} className="p-1 h-6 w-6" />
                    </div>

                    <div className="space-y-2 border-t pt-2 dark:border-border/40">
                      <div className="flex gap-2">
                        <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-0.5 dark:bg-primary/20 dark:text-primary-foreground">V</span>
                        <p className="text-sm font-bold text-foreground dark:text-foreground/90">
                          {wordData.definition.vi}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20 dark:text-muted-foreground/80">E</span>
                        <p className="text-xs text-muted-foreground font-medium italic line-clamp-3 dark:text-muted-foreground/70">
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
