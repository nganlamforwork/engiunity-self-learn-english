"use client";

import React from 'react';
import { Target, BookOpen, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CAMSession } from '@/types/vocab';

interface SessionStatsProps {
  session: CAMSession;
}

export const SessionStats: React.FC<SessionStatsProps> = ({ session }) => {
  const { config, journey } = session;

  const stats = [
    { label: 'Cấp độ', value: config.level, icon: Target },
    { label: 'Số từ', value: `${config.wordCount} từ`, icon: BookOpen },
    { label: 'Trạng thái', value: journey.overallStatus, icon: Clock },
    { label: 'Ngày tạo', value: format(new Date(session?.createdAt || Date.now()), 'dd/MM/yyyy HH:mm'), icon: Calendar },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-2 px-1 text-sm border-b border-border/50 dark:border-border/30">
      {stats.map((stat, i) => (
        <div key={i} className="flex items-center gap-2 group">
          <stat.icon size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
          
          <div className="flex gap-1.5 items-baseline">
            <span className="text-sm font-medium text-muted-foreground/70">
              {stat.label}:
            </span>
            <span className="font-semibold text-foreground/80">
              {stat.value}
            </span>
          </div>
          
          {i !== stats.length - 1 && (
            <div className="hidden md:block h-3 w-[1px] bg-border ml-4" />
          )}
        </div>
      ))}
    </div>
  );
};