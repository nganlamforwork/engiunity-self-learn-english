"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useContextualizationPhase } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';
import { ContextualizationPhase } from '@/components/pages/learning/vocab/phases/ContextualizationPhase';
import { SessionStepper } from '@/components/pages/learning/vocab/phases/SessionStepper';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Button } from '@/components/ui/button';

export default function ContextualizationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useContextualizationPhase(id);

  if (isLoading) {
    return <LoadingBlock variant="overlay" title="AI đang chuẩn bị ngữ cảnh..." description="Dưới ngòi bút của AI, một câu chuyện thú vị đang dần hiện ra." />;
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-bold text-destructive">Không thể tải dữ liệu</h2>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        title={session.config.topic}
        description={`Chủ đề phụ: ${session.config.subTopic || session.config.topic}`}
        backHref={`/learning/vocabulary/cam-method/sessions/${id}`}
      >
        <div className="hidden lg:block min-w-[500px]">
          <SessionStepper 
            session={session}
            currentViewingPhase={SessionPhase.CONTEXTUALIZATION}
          />
        </div>
      </PageHeader>

      <ContextualizationPhase session={session} />
    </div>
  );
}
