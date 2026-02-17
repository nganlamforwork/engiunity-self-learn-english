"use client";

import { Part1Execution } from '@/components/pages/learning/speaking/parts/Part1Execution';
import { Part2Execution } from '@/components/pages/learning/speaking/parts/Part2Execution';
import { Part3Execution } from '@/components/pages/learning/speaking/parts/Part3Execution';
import { PartProgressStepper } from '@/components/pages/learning/speaking/parts/PartProgressStepper';
import { SessionFinalResults } from '@/components/pages/learning/speaking/SessionFinalResults';
import { Button } from '@/components/ui/button';
import { LoadingBlock } from '@/components/ui/loading-block';
import { PageHeader } from '@/components/ui/page-header';
import { useSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';

export default function SpeakingSimulationPartPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const partParam = params.part as string; 

  // Validate part parameter and redirect if necessary
  useEffect(() => {
    // If it's just a number (1, 2, 3), redirect to part-X
    if (/^[1-3]$/.test(partParam)) {
      router.replace(`/learning/speaking/simulation/sessions/${id}/part-${partParam}`);
      return;
    }

    // Allow 'result' param
    if (partParam === 'result') {
        return;
    }

    // If it's the other formats part1, part2, part3, redirect to part-1, etc.
    if (/^part[1-3]$/.test(partParam)) {
      const num = partParam.replace('part', '');
      router.replace(`/learning/speaking/simulation/sessions/${id}/part-${num}`);
      return;
    }

    // If it's not strictly part-1, part-2, part-3, or result, redirect back
    if (!/^part-[1-3]$/.test(partParam) && partParam !== 'result') {
      router.replace(`/learning/speaking/simulation/sessions/${id}`);
    }
  }, [partParam, id, router]);

  const partNumber = useMemo(() => {
    if (partParam === 'result') return 4;
    if (/^part-[1-3]$/.test(partParam)) {
      return parseInt(partParam.replace('part-', ''));
    }
    return 1; // Default fallback while redirecting
  }, [partParam]);

  const { data: session, isLoading, error } = useSimulationSession(id);

  if (isLoading) {
    return <LoadingBlock variant="overlay" title="Đang tải dữ liệu luyện tập..." />;
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-bold text-destructive">Không thể tải dữ liệu</h2>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    );
  }
  const getTopicDescription = () => {
    const parts = [];
    if (session.part1Topic) parts.push(`Part 1: ${session.part1Topic}${session.part1Subtopic ? ` (${session.part1Subtopic})` : ''}`);
    if (session.part2And3Topic) parts.push(`Part 2, 3: ${session.part2And3Topic}${session.part2And3Subtopic ? ` (${session.part2And3Subtopic})` : ''}`);
    return parts.join(' • ') || "Mô phỏng bài thi IELTS Speaking";
  };

  const renderPartExecution = () => {
    switch (partNumber) {
      case 1:
        return <Part1Execution sessionId={id} />;
      case 2:
        return <Part2Execution sessionId={id} />;
      case 3:
        return <Part3Execution sessionId={id} />;
      case 4:
        return <SessionFinalResults sessionId={id} />;
      default:
        return (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Phần học không tồn tại</p>
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto">
      <PageHeader
        title={session.name}
        description={getTopicDescription()}
        backHref={`/learning/speaking/simulation/sessions/${id}`}
      >
        <div className="hidden lg:block min-w-[500px]">
          <PartProgressStepper
            sessionId={id}
            currentPart={partNumber}
            part1Status={session.part1Status}
            part2Status={session.part2Status}
            part3Status={session.part3Status}
          />
        </div>
      </PageHeader>

      <div className="mt-4">
        {renderPartExecution()}
      </div>
    </div>
  );
}
