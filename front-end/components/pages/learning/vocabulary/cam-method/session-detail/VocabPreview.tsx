"use client";

import { Badge } from '@/components/ui/badge';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { cn } from '@/lib/utils';
import { WordEntry } from '@/types/vocab';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import React, { useState } from 'react';

interface VocabPreviewProps {
  words: WordEntry[];
}

export const VocabPreview: React.FC<VocabPreviewProps> = ({ words }) => {
  const [expandedWord, setExpandedWord] = useState<string | null>(null);

  const toggleWord = (word: string) => {
    setExpandedWord(expandedWord === word ? null : word);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-muted-foreground">Danh sách từ vựng</h2>
          <Badge variant="secondary" className="rounded-full font-bold">{words.length}</Badge>
        </div>
      </div>

      <div className="max-h-[600px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-muted-foreground/20 dark:scrollbar-thumb-muted-foreground/10 space-y-2">
        {words.map((wordObj: WordEntry, idx) => {
          const isExpanded = expandedWord === wordObj.word;
          const definition = wordObj.definition;
          const example = wordObj.example;
          
          const defVi = (definition && typeof definition === 'object') ? (definition as any).vi : (typeof definition === 'string' ? definition : '');
          const defEn = (definition && typeof definition === 'object') ? (definition as any).en : null;
          const exVi = (example && typeof example === 'object') ? (example as any).vi : null;
          const exEn = (example && typeof example === 'object') ? (example as any).en : (typeof example === 'string' ? example : null);

          return (
            <div 
              key={wordObj.word}
              className={cn(
                "rounded-xl transition-all duration-300 ",
                isExpanded 
                  ? "border border-primary bg-card/50 dark:bg-card/20" 
                  : "hover:bg-muted/50 dark:hover:bg-muted/10"
              )}
            >
              {/* Trigger Header - Changed from <button> to <div> to avoid nested button error */}
              <div 
                onClick={() => toggleWord(wordObj.word)}
                className="w-full flex items-center gap-2 p-2 text-left group transition-colors cursor-pointer select-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleWord(wordObj.word);
                  }
                }}
                aria-expanded={isExpanded}
              >
                <span className={cn(
                  "w-6 text-sm font-bold tabular-nums transition-colors",
                  isExpanded ? "text-primary" : "text-muted-foreground"
                )}>
                  {idx + 1}
                </span>
                <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                  <span className={cn(
                    "font-bold shrink-0 transition-all duration-300",
                    isExpanded ? "text-primary text-lg" : "text-foreground"
                  )}>
                    {wordObj.word}
                  </span>
                  
                  {isExpanded ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                      <WordPOSTag pos={wordObj.pos} variant="solid" />
                      <WordTranscription transcription={wordObj.transliteration} size="sm" />
                      <TTSButton text={wordObj.word} size={12} className="p-1" />
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground font-medium truncate italic pt-0.5">
                      {defVi}
                    </span>
                  )}
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className={cn(
                    "text-muted-foreground/40 group-hover:text-primary transition-colors",
                    isExpanded && "text-primary"
                  )}
                >
                  <ChevronDown size={18} strokeWidth={2.5} />
                </motion.div>
              </div>

              {/* Collapsible Content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-12 pb-6 space-y-4">
                      {/* Definitions */}
                      <div className="space-y-2">
                        <div className="flex gap-3">
                          <span className="shrink-0 text-xs font-bold w-5 h-5 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1 dark:bg-primary/20">V</span>
                          <p className="text-base text-foreground font-bold">
                            {defVi}
                          </p>
                        </div>
                        {defEn && (
                          <div className="flex gap-3">
                            <span className="shrink-0 text-xs font-bold w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20">E</span>
                            <p className="text-sm text-muted-foreground font-medium italic">
                              {defEn}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Examples */}
                      {(exEn || exVi) && (
                        <div className="relative pl-6 space-y-2">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full dark:bg-primary/30" />
                          {exEn && (
                            <div className="flex items-start gap-2">
                              <p className="text-sm text-foreground/80 font-medium italic">
                                <HighlightedText 
                                  text={exEn || ""} 
                                  highlights={wordObj.word} 
                                  highlightClassName="text-primary underline-offset-4"
                                />
                              </p>
                              <TTSButton text={exEn || ""} size={12} className="p-1 mt-0.5 shrink-0" />
                            </div>
                          )}
                          {exVi && (
                            <p className="text-xs text-muted-foreground font-medium">
                              {exVi}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};
