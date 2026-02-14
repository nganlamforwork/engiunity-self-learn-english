"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProductionPhase } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';
import { ProductionPhase } from '@/components/pages/learning/vocab/phases/ProductionPhase';
import { SessionStepper } from '@/components/pages/learning/vocab/phases/SessionStepper';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Button } from '@/components/ui/button';

export default function ProductionPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useProductionPhase(id);

  if (isLoading) {
    return <LoadingBlock variant="overlay" title="AI Coach đang sẵn sàng..." description="Chuẩn bị bút và giấy (ảo) để bắt đầu thử thách viết lách nhé!" />;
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
            currentViewingPhase={SessionPhase.PRODUCTION}
          />
        </div>
      </PageHeader>

      <ProductionPhase session={session} />
    </div>
  );
}
