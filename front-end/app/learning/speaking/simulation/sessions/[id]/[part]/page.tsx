"use client";

import { Part1Execution } from '@/components/pages/learning/speaking/parts/Part1Execution';
import { Part2Execution } from '@/components/pages/learning/speaking/parts/Part2Execution';
import { Part3Execution } from '@/components/pages/learning/speaking/parts/Part3Execution';
import { PartProgressStepper } from '@/components/pages/learning/speaking/parts/PartProgressStepper';
import { Button } from '@/components/ui/button';
import { LoadingBlock } from '@/components/ui/loading-block';
import { PageHeader } from '@/components/ui/page-header';
import { useSimulationSession } from '@/hooks/features/use-speaking-ai';
import { useParams, useRouter } from 'next/navigation';

export default function SpeakingSimulationPartPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const partParam = params.part as string; // 'part1', 'part2', or 'part3'
  const partNumber = parseInt(partParam.replace('part', '')) || 1;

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

  const getPartTitle = () => {
    switch (partNumber) {
      case 1: return "Part 1: Introduction & Interview";
      case 2: return "Part 2: Individual Long Turn";
      case 3: return "Part 3: Two-way Discussion";
      default: return `Part ${partNumber}`;
    }
  };

  const getTopicDescription = () => {
    if (partNumber === 1) return session.part1Topic || "General Topic";
    return session.part2And3Topic || "Main Topic";
  };

  const renderPartExecution = () => {
    switch (partNumber) {
      case 1:
        return <Part1Execution sessionId={id} />;
      case 2:
        return <Part2Execution sessionId={id} />;
      case 3:
        return <Part3Execution sessionId={id} />;
      default:
        return (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Invalid part number</p>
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

      <div className="mt-6">
        {renderPartExecution()}
      </div>
    </div>
  );
}
