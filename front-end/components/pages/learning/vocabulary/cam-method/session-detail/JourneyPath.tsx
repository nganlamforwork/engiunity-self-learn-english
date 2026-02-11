"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SessionPhase, CAMJourney } from '@/types/vocab';

interface JourneyPathProps {
  journey: CAMJourney;
}

export const JourneyPath: React.FC<JourneyPathProps> = ({ journey }) => {
  return (
    <div className="space-y-6">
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
                  isActive ? "bg-primary border-primary ring-4 ring-primary/10" : 
                  isPast ? "bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : 
                  "bg-muted border-border"
                )} 
              />
              
              <div className={cn(
                "group p-4 rounded-2xl transition-all duration-500 border-2",
                isActive ? "bg-primary/5 border-primary shadow-md shadow-primary/5" : 
                isPast ? "bg-green-50/20 border-green-100/50 opacity-90" : 
                "bg-muted/30 border-transparent opacity-40 hover:opacity-60"
              )}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                  <h4 className={cn(
                    "text-base font-black transition-colors ",
                    isActive ? "text-primary" : isPast ? "text-green-700" : "text-muted-foreground"
                  )}>
                    {index + 1}. {phase === SessionPhase.DISCOVERY ? 'Khám phá (Discovery)' : 
                    phase === SessionPhase.IMMERSION ? 'Đắm mình (Immersion)' : 
                    'Sản xuất (Active Production)'}
                  </h4>

                  {isActive && (
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 ">
                      Đang thực hiện
                    </div>
                  )}
                  {isPast && (
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-green-600 bg-green-100/50 px-2.5 py-1 rounded-full border border-green-200 ">
                      <CheckCircle2 size={10} strokeWidth={3} /> Đã hoàn thành
                    </div>
                  )}
                </div>

                <p className={cn(
                  "text-sm font-medium leading-relaxed",
                  isActive ? "text-foreground/70" : "text-muted-foreground/60"
                )}>
                  {phase === SessionPhase.DISCOVERY && 'Tiếp nhận từ vựng qua định nghĩa và hình ảnh minh họa.'}
                  {phase === SessionPhase.IMMERSION && 'Hấp thụ qua các câu chuyện English Narrative cá nhân hóa.'}
                  {phase === SessionPhase.PRODUCTION && 'Tự sáng tạo nội dung và nhận phản hồi từ AI Coach.'}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
