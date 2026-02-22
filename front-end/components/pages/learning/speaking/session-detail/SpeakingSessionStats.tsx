"use client";

import { Badge } from '@/components/ui/badge';
import { SourceBadge } from '@/components/ui/source-badge';
import { SPEAKING_GRADING_MODE_LABELS, SPEAKING_SESSION_STATUS_MAP } from '@/lib/constants/speaking-simulation';
import { SPEAKING_SOURCE_BADGE } from '@/lib/constants/speaking-source-badges';
import { formatFullDateTime } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import { QuestionsSource, SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { Layers } from 'lucide-react';
import React from 'react';

interface SpeakingSessionStatsProps {
  session: SpeakingSimulationSession;
}

export const SpeakingSessionStats: React.FC<SpeakingSessionStatsProps> = ({ session }) => {
  const { overallStatus, questionsSource, gradingMode, metadata, createdAt, updatedAt } = session;
  const status = SPEAKING_SESSION_STATUS_MAP[overallStatus as keyof typeof SPEAKING_SESSION_STATUS_MAP] || SPEAKING_SESSION_STATUS_MAP[SessionStatus.NEW];
  const sourceBadge = SPEAKING_SOURCE_BADGE[questionsSource];

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4 py-4 text-sm border-b border-border">
      {/* Source */}
      <div className="flex items-center gap-2" title="Nguồn câu hỏi">
        <SourceBadge variant={sourceBadge.variant} label={sourceBadge.label} size="sm" />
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
          {SPEAKING_GRADING_MODE_LABELS[gradingMode]}
        </Badge>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />

      {/* Date */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Khởi tạo lúc: <span className="text-foreground font-bold">{formatFullDateTime(new Date(createdAt))}</span></span>
      </div>

      <div className="hidden md:block h-4 w-[1px] bg-border" />
      
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Cập nhật lúc: <span className="text-foreground font-bold">{formatFullDateTime(new Date(updatedAt))}</span></span>
      </div>
    </div>
  );
};
