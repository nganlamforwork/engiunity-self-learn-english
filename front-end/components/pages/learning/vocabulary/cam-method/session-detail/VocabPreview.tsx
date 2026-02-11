"use client";

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { WordEntry } from '@/types/vocab';
import { ChevronDown, Volume2 } from 'lucide-react';
import { TTSButton } from '@/components/ui/tts-button';
import { HighlightedText } from '@/components/ui/highlighted-text';

interface VocabPreviewProps {
  words: WordEntry[];
}

export const VocabPreview: React.FC<VocabPreviewProps> = ({ words }) => {
  const [expandedWord, setExpandedWord] = useState<string | null>(null);

  const toggleWord = (word: string) => {
    setExpandedWord(expandedWord === word ? null : word);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-muted-foreground uppercase">Danh sách từ vựng</h2>
          <Badge variant="secondary" className="rounded-full font-bold">{words.length}</Badge>
        </div>
      </div>

      <div className="max-h-[600px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-muted-foreground/20 space-y-2">
        {words.map((wordObj: any, idx) => {
          const isExpanded = expandedWord === wordObj.word;
          const definition = wordObj.definition || wordObj.meaning;
          const example = wordObj.example;
          
          const defVi = typeof definition === 'object' ? definition.vi : definition;
          const defEn = typeof definition === 'object' ? definition.en : null;
          const exVi = typeof example === 'object' ? example.vi : null;
          const exEn = typeof example === 'object' ? (example.en || example) : (typeof example === 'string' ? example : null);

          return (
            <div 
              key={wordObj.word}
              className={cn(
                "rounded-xl transition-all duration-300 border-2",
                isExpanded 
                  ? "border-primary" 
                  : "border-transparent hover:bg-muted"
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
                    isExpanded ? "text-primary text-xl" : "text-foreground"
                  )}>
                    {wordObj.word}
                  </span>
                  
                  {isExpanded ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                      {wordObj.pos && (
                        <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary uppercase">
                          {wordObj.pos}
                        </span>
                      )}
                      {(wordObj.transliteration || wordObj.ipa) && (
                        <div className="flex items-center gap-2">
                          <span className="text-md font-medium italic font-serif">
                            /{wordObj.transliteration || wordObj.ipa}/
                          </span>
                          <TTSButton text={wordObj.word} size={12} className="p-1" />
                        </div>
                      )}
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
                          <span className="shrink-0 text-xs font-black w-5 h-5 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1">V</span>
                          <p className="text-base text-foreground font-bold">
                            {defVi}
                          </p>
                        </div>
                        {defEn && (
                          <div className="flex gap-3">
                            <span className="shrink-0 text-xs font-black w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5">E</span>
                            <p className="text-sm text-muted-foreground font-medium italic">
                              {defEn}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Examples */}
                      {(exEn || exVi) && (
                        <div className="relative pl-6 space-y-2">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
                          {exEn && (
                            <div className="flex items-start gap-2">
                              <p className="text-sm text-foreground/80 font-medium italic">
                                "
                                <HighlightedText 
                                  text={exEn} 
                                  highlights={wordObj.word} 
                                  highlightClassName="text-primary underline-offset-4"
                                />
                                "
                              </p>
                              <TTSButton text={exEn} size={12} className="p-1 mt-0.5 shrink-0" />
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
