"use client";

import { Badge } from '@/components/ui/badge';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { cn } from '@/lib/utils';
import { CAMSession, SessionStatus } from '@/types/vocab';
import { format } from 'date-fns';
import React from 'react';

interface SessionStatsProps {
  session: CAMSession;
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-900/30' 
  },
  [SessionStatus.LEARNING]: { 
    label: 'Đang học', 
    className: 'bg-orange-500/10 text-orange-600 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-900/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-900/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-slate-500/10 text-slate-600 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-800' 
  },
  [SessionStatus.DELETED]: { 
    label: 'Đã xóa', 
    className: 'bg-destructive/10 text-destructive border-destructive/20' 
  },
};

export const SessionStats: React.FC<SessionStatsProps> = ({ session }) => {
  const { config, journey, updatedAt, createdAt } = session;
  const status = statusMap[journey.overallStatus];

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4 py-4 text-sm border-b border-border">
      {/* Level */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Trình độ:</span>
        <CEFRBadge level={config.level} size="md" />
      </div>
      
      <div className="hidden md:block h-4 w-[1px] bg-border" />

      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Từ mục tiêu:</span>
        <span className="font-bold text-foreground">{config.wordCount}</span>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />

      {/* Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>Trạng thái:</span>
          <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-xs font-bold shadow-none border", status.className)}>
            {status.label}
          </Badge>
        </div>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />

      {/* Date */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Khởi tạo lúc: <span className="text-foreground font-bold">{format(new Date(createdAt), 'HH:mm • dd/MM/yyyy')}</span></span>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />
      
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Cập nhật lúc: <span className="text-foreground font-bold">{format(new Date(updatedAt), 'HH:mm • dd/MM/yyyy')}</span></span>
      </div>
    </div>
  );
};