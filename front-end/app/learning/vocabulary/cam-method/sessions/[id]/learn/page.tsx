"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionDetail } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';
import { DiscoveryPhase } from '@/components/pages/learning/vocab/phases/DiscoveryPhase';
import { ContextualizationPhase } from '@/components/pages/learning/vocab/phases/ContextualizationPhase';
import { ProductionPhase } from '@/components/pages/learning/vocab/phases/ProductionPhase';
import { Stepper } from '@/components/ui/stepper';

// Map current phase to Component
const PhaseComponents = {
  [SessionPhase.DISCOVERY]: DiscoveryPhase,
  [SessionPhase.CONTEXTUALIZATION]: ContextualizationPhase,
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
        <div className="hidden lg:block min-w-[400px]">
          <Stepper 
            size="sm"
            showDescription={false}
            steps={Object.values(SessionPhase).map(phase => ({
               id: phase,
               ...SESSION_PHASE_METADATA[phase]
            }))}
            currentStepIndex={Object.values(SessionPhase).indexOf(session.journey.currentPhase)}
          />
        </div>
      </PageHeader>

      <CurrentPhaseComponent session={session} />
    </div>
  );
}
