"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SessionPhase, CAMJourney, SESSION_PHASE_METADATA } from '@/types/vocab';

interface JourneyPathProps {
  journey: CAMJourney;
}

export const JourneyPath: React.FC<JourneyPathProps> = ({ journey }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-2">
        <h2 className="text-sm font-bold text-muted-foreground uppercase">Lộ trình học tập</h2>
      </div>
      
      <div className="relative border-l-4 border-muted/30 pl-8 md:pl-12 ml-4 md:ml-6 space-y-6">
        {Object.values(SessionPhase).map((phase, index) => {
          const isActive = journey.currentPhase === phase;
          const isPast = Object.values(SessionPhase).indexOf(journey.currentPhase) > index;
          
          return (
            <motion.div 
              key={phase} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.15, duration: 0.5 }}
              className="relative"
            >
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
                  "bg-muted border-border dark:bg-muted/20"
                )} 
              />
              
              <div className={cn(
                "group p-4 rounded-2xl transition-all duration-500 border",
                isActive ? "bg-primary/5 border-primary shadow-md shadow-primary/5 dark:bg-primary/10 dark:border-primary/50" : 
                isPast ? "bg-success/10 border-success/30 opacity-90 dark:bg-success/5 dark:border-success/20" : 
                "bg-muted/30 border-transparent opacity-40 hover:opacity-60 dark:bg-muted/10 shadow-sm transition-colors"
              )}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                  <h4 className={cn(
                    "text-base font-black transition-colors ",
                    isActive ? "text-primary" : isPast ? "text-success" : "text-muted-foreground"
                  )}>
                    {index + 1}. {SESSION_PHASE_METADATA[phase].title} ({SESSION_PHASE_METADATA[phase].label})
                  </h4>

                  {isActive && (
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 dark:bg-primary/20 dark:border-primary/30">
                      Đang thực hiện
                    </div>
                  )}
                  {isPast && (
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/20 dark:bg-success/5 dark:border-success/10">
                      <CheckCircle2 size={10} strokeWidth={3} /> Đã hoàn thành
                    </div>
                  )}
                </div>

                <p className={cn(
                  "text-sm font-medium",
                  isActive ? "text-foreground/70 dark:text-foreground/80" : "text-muted-foreground/60"
                )}>
                  {SESSION_PHASE_METADATA[phase].description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
