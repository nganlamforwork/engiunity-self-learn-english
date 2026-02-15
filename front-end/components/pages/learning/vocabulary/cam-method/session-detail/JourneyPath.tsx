"use client";

import { cn } from '@/lib/utils';
import { CAMJourney, SESSION_PHASE_METADATA, SessionPhase } from '@/types/vocab';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import React from 'react';

import { useRouter } from 'next/navigation';

interface JourneyPathProps {
  journey: CAMJourney;
  sessionId: string;
}

export const JourneyPath: React.FC<JourneyPathProps> = ({ journey, sessionId }) => {
  const router = useRouter();
  const phases = Object.values(SessionPhase);
  const currentPhaseIndex = phases.indexOf(journey.currentPhase);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-2">
        <h2 className="text-sm font-bold text-muted-foreground">Lộ trình học tập</h2>
      </div>
      
      <div className="relative pl-8 md:pl-12 ml-4 md:ml-6 space-y-6">
        {phases.map((phase, index) => {
          const phaseKey = phase.toLowerCase() as 'discovery' | 'contextualization' | 'production';
          const phaseState = journey.phaseStates?.[phaseKey];
          const isCompleted = phaseState?.status === 'COMPLETED';
          
          // Phase is active if it's the current journey phase AND not completed
          const isActive = journey.currentPhase === phase && !isCompleted;
          
          // Phase is past if it was completed or its index is less than the current session phase's index
          const isPast = isCompleted; 
          
          const isAccessible = index <= currentPhaseIndex || isCompleted;
          
          return (
            <motion.div 
              key={phase} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.15, duration: 0.5 }}
              className="relative"
            >
              {/* Progress Line Segment */}
              {index < phases.length - 1 && (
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
                    router.push(`/learning/vocabulary/cam-method/sessions/${sessionId}/${phase.toLowerCase()}`);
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
                    isActive ? "text-primary" : isPast ? "text-success" : "text-muted-foreground"
                  )}>
                    {index + 1}. {SESSION_PHASE_METADATA[phase].title} ({SESSION_PHASE_METADATA[phase].label})
                  </h4>

                  <div className="flex items-center gap-2">
                    {isActive && (
                      <div className="whitespace-nowrap inline-flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 dark:bg-primary/20 dark:border-primary/30">
                        Đang thực hiện
                      </div>
                    )}
                    {isPast && (
                      <div className="whitespace-nowrap inline-flex items-center gap-2 text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/20 dark:bg-success/5 dark:border-success/10">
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
                    {SESSION_PHASE_METADATA[phase].description}
                  </p>

                  {isAccessible && (
                    <div className={cn(
                      "absolute inset-0 flex items-center justify-start gap-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0",
                      isActive ? "text-primary" : "text-success"
                    )}>
                      Nhấn để xem chi tiết <ChevronRight size={14} strokeWidth={3} />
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
