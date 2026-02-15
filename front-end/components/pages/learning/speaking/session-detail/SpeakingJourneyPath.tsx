"use client";

import { cn } from '@/lib/utils';
import { PartStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';

interface SpeakingJourneyPathProps {
  session: SpeakingSimulationSession;
}

const PART_METADATA = {
  1: {
    title: 'Part 1',
    label: 'Introduction & Interview',
    description: 'Trả lời các câu hỏi về bản thân, gia đình, công việc...',
    route: 'part-1',
  },
  2: {
    title: 'Part 2',
    label: 'Individual Long Turn',
    description: 'Nói về một chủ đề cụ thể trong vòng 2 phút dựa trên Cue Card.',
    route: 'part-2',
  },
  3: {
    title: 'Part 3',
    label: 'Two-way Discussion',
    description: 'Thảo luận chuyên sâu về các vấn đề liên quan đến chủ đề ở Part 2.',
    route: 'part-3',
  },
};

export const SpeakingJourneyPath: React.FC<SpeakingJourneyPathProps> = ({ session }) => {
  const router = useRouter();
  const { id: sessionId, selectedParts, currentPart } = session;

  const parts = [1, 2, 3].filter(p => selectedParts[p]);

  const getPartStatus = (partNum: number): PartStatus => {
    if (partNum === 1) return session.part1Status;
    if (partNum === 2) return session.part2Status;
    if (partNum === 3) return session.part3Status;
    return PartStatus.PENDING;
  };

  // The first part that is not completed is the "Active" one
  const firstUnfinishedPart = parts.find(p => {
    const s = getPartStatus(p);
    return s !== PartStatus.DONE && s !== PartStatus.MARKED;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-2">
        <h2 className="text-sm font-bold text-muted-foreground">Lộ trình luyện tập</h2>
      </div>
      
      <div className="relative pl-8 md:pl-12 ml-4 md:ml-6 space-y-6">
        {parts.map((partNum, index) => {
          const metadata = PART_METADATA[partNum as keyof typeof PART_METADATA];
          const status = getPartStatus(partNum);
          
          const isCompleted = status === PartStatus.DONE || status === PartStatus.MARKED;
          // Active if explicitly doing or if it's the first encounterable unfinished part
          const isActive = status === PartStatus.DOING || partNum === firstUnfinishedPart;
          const isPast = isCompleted;
          
          // Accessible if completed, or it's the currently active/unfinished part
          const isAccessible = isCompleted || partNum === firstUnfinishedPart;

          return (
            <motion.div 
              key={partNum} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.15, duration: 0.5 }}
              className="relative"
            >
              {/* Progress Line Segment */}
              {index < parts.length - 1 && (
                <div className={cn(
                  "absolute -left-[34.5px] md:-left-[50.5px] top-6 w-1 h-[calc(100%+24px)] transition-colors duration-500",
                  isPast ? "bg-success shadow-[0_0_8px_rgba(34,197,94,0.3)]" : "bg-muted"
                )} />
              )}

              <motion.div 
                animate={isActive ? { 
                  scale: [1, 1.15, 1],
                  boxShadow: ["0 0 0px rgba(59, 130, 246, 0)", "0 0 12px rgba(59, 130, 246, 0.3)", "0 0 0px rgba(59, 130, 246, 0)"]
                } : {}}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className={cn(
                  "absolute -left-[42px] md:-left-[58px] top-1 h-5 w-5 rounded-full border-4 transition-all duration-500 z-10",
                  isActive ? "bg-primary border-primary ring-4 ring-primary/10 dark:ring-primary/20" : 
                  isPast ? "bg-success border-success shadow-sm" : 
                  "bg-muted border-border"
                )} 
              />
              
              <div 
                onClick={() => {
                  if (isAccessible) {
                    router.push(`/learning/speaking/simulation/sessions/${sessionId}/${metadata.route}`);
                  }
                }}
                className={cn(
                  "group relative p-4 rounded-2xl transition-all duration-500 border overflow-hidden",
                  isActive ? "bg-primary/5 border-primary shadow-md shadow-primary/5 dark:bg-primary/10 dark:border-primary/50" : 
                  isPast ? "bg-success/5 border-success/30 hover:border-success/60 opacity-90 dark:bg-success/5 dark:border-success/20" : 
                  "bg-muted border-transparent shadow-sm",
                  isAccessible ? "cursor-pointer hover:shadow-lg" : "cursor-not-allowed"
                )}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                  <h4 className={cn(
                    "text-base font-bold transition-colors ",
                    isActive ? "text-primary" : isPast ? "text-success dark:text-success" : "text-muted-foreground"
                  )}>
                    {metadata.title}. {metadata.label}
                  </h4>

                  <div className="flex items-center gap-2">
                    {isActive && (
                      <div className="whitespace-nowrap inline-flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 dark:bg-primary/20 dark:border-primary/30">
                        Đang thực hiện
                      </div>
                    )}
                    {isPast && (
                      <div className="whitespace-nowrap inline-flex items-center gap-2 text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/20 dark:bg-success/5 dark:border-success/10 dark:text-success">
                        <CheckCircle2 size={10} strokeWidth={3} /> Đã hoàn thành
                      </div>
                    )}
                    {!isAccessible && (
                      <div className="whitespace-nowrap inline-flex items-center gap-2 text-xs font-bold text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border">
                        <Lock size={10} /> Đang khóa
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative mt-1">
                  <p className={cn(
                    "text-sm font-medium text-muted-foreground transition-all duration-300",
                    isAccessible && "group-hover:opacity-0 group-hover:translate-y-1"
                  )}>
                    {metadata.description}
                  </p>

                  {isAccessible && (
                    <div className={cn(
                      "absolute inset-0 flex items-center justify-start gap-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0",
                      isActive ? "text-primary" : "text-success dark:text-success"
                    )}>
                      {isPast ? "Nhấn để xem lại" : "Nhấn để bắt đầu"} <ChevronRight size={14} strokeWidth={3} />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
