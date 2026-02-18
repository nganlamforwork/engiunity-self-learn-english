"use client";

import { EditSessionDialog } from '@/components/pages/learning/speaking/EditSessionDialog';
import { FinalGradingSection } from '@/components/pages/learning/speaking/session-detail/FinalGradingSection';
import { SpeakingJourneyPath } from '@/components/pages/learning/speaking/session-detail/SpeakingJourneyPath';
import { SpeakingPartPreview } from '@/components/pages/learning/speaking/session-detail/SpeakingPartPreview';
import { SpeakingSessionStats } from '@/components/pages/learning/speaking/session-detail/SpeakingSessionStats';
import { Button } from '@/components/ui/button';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { CEFR_MILESTONES, CircularProgress } from '@/components/ui/cefr-circular-progress';
import { PageHeader } from '@/components/ui/page-header';
import { useSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { getIELTSBandInfo } from '@/lib/constants/ielts-mapping';
import { getNextInProgressPart } from '@/lib/speaking-utils';
import { cn } from '@/lib/utils';
import { SessionStatus } from '@/types/speaking-simulation';
import { ArrowLeft, ArrowRight, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function SpeakingSessionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { data: session, isLoading, error } = useSimulationSession(id);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse max-w-4xl mx-auto">
        <div className="h-40 bg-secondary/20 rounded-3xl w-full" />
        <div className="space-y-6">
            <div className="h-24 bg-secondary/10 rounded-2xl w-full" />
            <div className="h-24 bg-secondary/10 rounded-2xl w-full" />
            <div className="h-24 bg-secondary/10 rounded-2xl w-full" />
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <h2 className="text-2xl font-bold">Không tìm thấy phiên học</h2>
        <p className="text-muted-foreground">Phiên học này không tồn tại hoặc đã bị xóa.</p>
        <Link href="/learning/speaking">
          <Button variant="outline" className="font-bold" startIcon={<ArrowLeft />}>
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  const { name, part1Topic, part1Subtopic, part2And3Topic, part2And3Subtopic, overallStatus, currentPart, fullContent, selectedParts } = session;
  
  const getTopicDescription = () => {
    const parts = [];
    if (part1Topic) parts.push(`Part 1: ${part1Topic}${part1Subtopic ? ` (${part1Subtopic})` : ''}`);
    if (part2And3Topic) parts.push(`Part 2, 3: ${part2And3Topic}${part2And3Subtopic ? ` (${part2And3Subtopic})` : ''}`);
    return parts.join(' • ') || "Mô phỏng bài thi IELTS Speaking";
  };

  // Determine text for the start button
  const getButtonText = () => {
    if (overallStatus === SessionStatus.NEW) return "Bắt đầu ngay";
    if (overallStatus === SessionStatus.COMPLETED) return "Xem lại kết quả";
    return "Tiếp tục luyện tập";
  };

  const getStartRoute = () => {
    if (overallStatus === SessionStatus.COMPLETED) {
      return `/learning/speaking/simulation/sessions/${id}/result`;
    }
    // Navigate to the next appropriate part (first non-MARKED part)
    const nextPart = getNextInProgressPart(session);
    return `/learning/speaking/simulation/sessions/${id}/part-${nextPart}`;
  };

  return (
    <div className="mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title={name || "IELTS Speaking Session"}
        description={getTopicDescription()}
        backHref="/learning/speaking/simulation/sessions"
      >
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="md"
            startIcon={<Pencil size={18} />}
            onClick={() => setEditDialogOpen(true)}
          >
            Chỉnh sửa
          </Button>
          <Link href={getStartRoute()}>
            <Button size="md" className="font-bold" 
            endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" />}>
              {getButtonText()}
            </Button>
          </Link>
        </div>
      </PageHeader>

      <EditSessionDialog
        session={session}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      <SpeakingSessionStats session={session} />

      <FinalGradingSection session={session} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          {fullContent && (
            <SpeakingPartPreview content={fullContent} selectedParts={selectedParts} />
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {session.gradingSummary?.overallBand && (
            <div className="flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-2 duration-700 delay-200">
               <h3 className="font-bold text-lg mb-4 text-center">Overall Band Score</h3>
               <CircularProgress 
                 value={session.gradingSummary.overallBand} 
                 max={9} 
                 size="xl" 
                 milestones={CEFR_MILESTONES}
               >
                 <div className={cn("text-5xl font-bold", getIELTSBandInfo(session.gradingSummary.overallBand).colorClass)}>
                   {session.gradingSummary.overallBand.toFixed(1)}
                 </div>
               </CircularProgress>
                 <CEFRBadge level={getIELTSBandInfo(session.gradingSummary.overallBand).cefr} mode="full" size="lg" className="mt-4"/>
            </div>
          )}
          <SpeakingJourneyPath session={session} />
        </div>
      </div>
    </div>
  );
}
