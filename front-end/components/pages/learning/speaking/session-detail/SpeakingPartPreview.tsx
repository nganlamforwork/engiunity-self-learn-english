"use client";

import { cn } from '@/lib/utils';
import { SpeakingSimulationContent } from '@/types/speaking-simulation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, MessageSquare, Mic, User } from 'lucide-react';
import React, { useState } from 'react';

interface SpeakingPartPreviewProps {
  content: SpeakingSimulationContent;
  selectedParts: Record<number, boolean>;
}

export const SpeakingPartPreview: React.FC<SpeakingPartPreviewProps> = ({ content, selectedParts }) => {
  const [expandedParts, setExpandedParts] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
  });

  const togglePart = (part: number) => {
    setExpandedParts(prev => ({ ...prev, [part]: !prev[part] }));
  };

  const partConfig = [
    { id: 1, title: 'Part 1: Introduction & Interview', icon: User, color: 'text-blue-500', data: content.part1 },
    { id: 2, title: 'Part 2: Individual Long Turn (Cue Card)', icon: Mic, color: 'text-purple-500', data: content.part2 },
    { id: 3, title: 'Part 3: Two-way Discussion', icon: MessageSquare, color: 'text-orange-500', data: content.part3 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-2">
        <h2 className="text-sm font-bold text-muted-foreground">Nội dung câu hỏi</h2>
      </div>

      <div className="space-y-3">
        {partConfig.map((part) => {
          if (!selectedParts[part.id]) return null;
          const isExpanded = expandedParts[part.id];
          const Icon = part.icon;

          return (
            <div 
              key={part.id}
              className={cn(
                "rounded-2xl transition-all duration-300 border",
                isExpanded ? "border-primary/30 bg-card/50 shadow-sm" : "hover:bg-muted/50 border-transparent bg-muted/20"
              )}
            >
              <button 
                onClick={() => togglePart(part.id)}
                className="w-full flex items-center justify-between p-4 text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-xl bg-background border", isExpanded ? "border-primary/20" : "border-transparent")}>
                    <Icon size={18} className={part.color} />
                  </div>
                  <div>
                    <h3 className={cn("font-bold transition-colors", isExpanded ? "text-primary" : "text-foreground")}>
                      {part.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {part.id === 2 ? "1 chủ đề (Cue Card)" : `${(part.data as any)?.questions?.length || 0} câu hỏi`}
                    </p>
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  className="text-muted-foreground"
                >
                  <ChevronDown size={20} />
                </motion.div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-0">
                      <div className="bg-background/50 rounded-xl p-4 border border-border/50 space-y-4">
                        {part.id === 2 ? (
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Instructions</span>
                              <p className="text-sm font-medium leading-relaxed italic text-foreground/90">
                                {content.part2.cueCard.instructions}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">You should say:</span>
                              <ul className="space-y-1">
                                {content.part2.cueCard.bulletPoints.map((point, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary/40 shrink-0" />
                                    {point}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {(part.data as any)?.questions?.map((q: any, i: number) => (
                              <div key={q.id || i} className="flex gap-3 items-start">
                                <span className="flex-shrink-0 w-5 h-5 rounded-lg bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground mt-0.5">
                                  {i + 1}
                                </span>
                                <p className="text-sm font-medium text-foreground/80 leading-snug">
                                  {q.questionText}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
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
