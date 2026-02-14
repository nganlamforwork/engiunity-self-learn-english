"use client";

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionDetail } from '@/hooks/features/use-vocab-sessions';
import { SessionPhase } from '@/types/vocab';
import { LoadingBlock } from '@/components/ui/loading-block';

/**
 * Smart Router Page
 * This page fetches the session overview and redirects the user to the appropriate
 * phase-specific URL based on their current progress.
 */
export default function LearningSessionRouter() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useSessionDetail(id);

  useEffect(() => {
    if (session) {
      const phase = session.journey.currentPhase.toLowerCase();
      router.replace(`/learning/vocabulary/cam-method/sessions/${id}/${phase}`);
    }
  }, [session, id, router]);

  if (isLoading) {
    return <LoadingBlock variant="overlay" title="Đang xác định lộ trình..." description="Hệ thống đang kiểm tra tiến độ học tập của bạn." />;
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-bold text-destructive">Không thể tải dữ liệu session</h2>
        <button 
          onClick={() => router.push('/learning/vocabulary/cam-method')}
          className="text-primary hover:underline"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return <LoadingBlock variant="overlay" title="Đang chuyển hướng..." />;
}
