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
    className: 'bg-info/10 text-info border-info/20 dark:bg-info/20 dark:text-info/40 dark:border-info/30' 
  },
  [SessionStatus.IN_PROGRESS]: { 
    label: 'Đang luyện tập', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.PARTIALLY_COMPLETED]: { 
    label: 'Cần chấm điểm', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-muted/10 text-muted border-muted/20 dark:bg-muted/20 dark:text-muted/40 dark:border-muted/30' 
  },
};

const sourceMap = {
  [QuestionsSource.AI_GENERATED]: { label: 'AI Generated', icon: Sparkles, color: 'text-purple-500' },
  [QuestionsSource.MANUAL]: { label: 'Manual Entry', icon: FileText, color: 'text-info' },
  [QuestionsSource.CSV_IMPORT]: { label: 'CSV Import', icon: Globe, color: 'text-warning' },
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
