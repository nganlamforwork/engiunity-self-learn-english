"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionDetail } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, BookOpen, Brain, PenTool } from 'lucide-react';
import { SessionPhase } from '@/types/vocab';
import { DiscoveryPhase } from '@/components/pages/learning/vocab/phases/DiscoveryPhase';
import { ImmersionPhase } from '@/components/pages/learning/vocab/phases/ImmersionPhase';
import { ProductionPhase } from '@/components/pages/learning/vocab/phases/ProductionPhase';

// Map current phase to Component
const PhaseComponents = {
  [SessionPhase.DISCOVERY]: DiscoveryPhase,
  [SessionPhase.IMMERSION]: ImmersionPhase,
  [SessionPhase.PRODUCTION]: ProductionPhase,
};

export default function LearningSessionPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useSessionDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 animate-pulse">
        <div className="h-12 w-1/3 bg-secondary/30 rounded-lg"/>
        <div className="grid grid-cols-2 gap-4">
            <div className="h-64 bg-secondary/30 rounded-xl"/>
            <div className="h-64 bg-secondary/30 rounded-xl"/>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-bold">Không thể tải dữ liệu</h2>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    );
  }

  const CurrentPhaseComponent = PhaseComponents[session.journey.currentPhase] || DiscoveryPhase;

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        title={session.config.topic}
        description={`Learning Session: ${session.config.subTopic || session.config.topic}`}
        backHref={`/learning/vocabulary/cam-method/sessions/${id}`}
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/20 px-3 py-1.5 rounded-full">
            {session.journey.currentPhase === SessionPhase.DISCOVERY && <BookOpen size={16} />}
            {session.journey.currentPhase === SessionPhase.IMMERSION && <Brain size={16} />}
            {session.journey.currentPhase === SessionPhase.PRODUCTION && <PenTool size={16} />}
            <span className="font-medium">{session.journey.currentPhase}</span>
        </div>
      </PageHeader>

      <CurrentPhaseComponent session={session} />
    </div>
  );
}
