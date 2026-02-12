"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionDetail } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Play } from 'lucide-react';
import { SessionStatus } from '@/types/vocab';
import { SessionStats } from '@/components/pages/learning/vocabulary/cam-method/session-detail/SessionStats';
import { VocabPreview } from '@/components/pages/learning/vocabulary/cam-method/session-detail/VocabPreview';
import { JourneyPath } from '@/components/pages/learning/vocabulary/cam-method/session-detail/JourneyPath';

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useSessionDetail(id);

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
        <Button onClick={() => router.push('/learning/vocabulary/cam-method')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const { config, journey, content } = session;

  return (
    <div className="mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title={config.topic}
        description={config.subTopic || "Chi tiết phiên học từ vựng"}
        backHref="/learning/vocabulary/cam-method"
      >
        <div className="flex gap-3">
            <Button size="md" asChild>
                <Link href={`/learning/vocabulary/cam-method/sessions/${id}/learn`}>
                    <Play className="mr-2 h-4 w-4" fill="currentColor" />
                    {journey.overallStatus === SessionStatus.NEW ? 'Bắt đầu học ngay' : 'Tiếp tục học'}
                </Link>
            </Button>
        </div>
      </PageHeader>

      <SessionStats session={session} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <VocabPreview words={content.words} />
        </div>

        <div className="lg:col-span-5">
          <JourneyPath journey={journey} sessionId={id} />
        </div>
      </div>
    </div>
  );
}
