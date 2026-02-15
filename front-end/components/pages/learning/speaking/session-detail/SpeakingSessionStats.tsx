"use client";

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { GradingMode, QuestionsSource, SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { format } from 'date-fns';
import { FileText, Globe, Layers, Sparkles } from 'lucide-react';
import React from 'react';

interface SpeakingSessionStatsProps {
  session: SpeakingSimulationSession;
}

const statusMap = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-900/30' 
  },
  [SessionStatus.IN_PROGRESS]: { 
    label: 'Đang luyện tập', 
    className: 'bg-orange-500/10 text-orange-600 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-900/30' 
  },
  [SessionStatus.PARTIALLY_COMPLETED]: { 
    label: 'Cần chấm điểm', 
    className: 'bg-amber-500/10 text-amber-600 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-900/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-900/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-slate-500/10 text-slate-600 border-slate-200 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-800' 
  },
};

const sourceMap = {
  [QuestionsSource.AI_GENERATED]: { label: 'AI Generated', icon: Sparkles, color: 'text-purple-500' },
  [QuestionsSource.MANUAL]: { label: 'Manual Entry', icon: FileText, color: 'text-blue-500' },
  [QuestionsSource.CSV_IMPORT]: { label: 'CSV Import', icon: Globe, color: 'text-orange-500' },
};

export const SpeakingSessionStats: React.FC<SpeakingSessionStatsProps> = ({ session }) => {
  const { overallStatus, questionsSource, gradingMode, metadata, createdAt, updatedAt } = session;
  const status = statusMap[overallStatus as keyof typeof statusMap] || statusMap[SessionStatus.NEW];
  const sourceInfo = sourceMap[questionsSource as keyof typeof sourceMap];
  const SourceIcon = sourceInfo?.icon || FileText;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4 py-4 text-sm border-b border-border">
      {/* Source */}
      <div className="flex items-center gap-2 text-muted-foreground" title="Nguồn câu hỏi">
        <SourceIcon size={16} className={sourceInfo?.color} />
        <span className="font-medium text-foreground">{sourceInfo?.label}</span>
      </div>
      
      {/* Difficulty - Only show for Manual/CSV */}
      {questionsSource !== QuestionsSource.AI_GENERATED && (
        <>
          <div className="hidden md:block h-4 w-[1px] bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers size={16} className="text-blue-400" />
            <span>Độ khó:</span>
            <span className="font-bold text-foreground">{metadata?.difficulty || 'N/A'}</span>
          </div>
        </>
      )}

      <div className="hidden md:block h-4 w-[1px] bg-border" />

      {/* Status */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Trạng thái:</span>
        <Badge variant="outline" rounded="full" className={cn(status.className)}>
          {status.label}
        </Badge>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />

      {/* Grading Mode */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Chế độ chấm:</span>
        <Badge variant="secondary" rounded="full">
          {gradingMode === GradingMode.PER_PART ? 'Từng phần' : 'Chấm cuối cùng'}
        </Badge>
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
