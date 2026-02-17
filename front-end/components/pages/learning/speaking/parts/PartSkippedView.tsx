'use client';

import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { Button } from '@/components/ui/button';
import { LoadingBlock } from '@/components/ui/loading-block';
import { useSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { getNextPartToExecute, getPartPath } from '@/lib/speaking-utils';
import { PartStatus } from '@/types/speaking-simulation';
import { ArrowLeft, ArrowRight, CheckCircle, SkipForward } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PartSkippedViewProps {
  sessionId: string;
  partNumber: number;
}

export function PartSkippedView({ sessionId, partNumber }: PartSkippedViewProps) {
  const router = useRouter();
  const { data: session, isLoading } = useSimulationSession(sessionId);

  const handleGoBack = () => {
    router.push(`/learning/speaking/simulation/sessions/${sessionId}`);
  };

  if (isLoading || !session) {
    return (
      <LoadingBlock />
    );
  }

  const nextPart = getNextPartToExecute(session, partNumber);
  const nextPath = nextPart 
    ? getPartPath(sessionId, nextPart) 
    : `/learning/speaking/simulation/sessions/${sessionId}/result`;

  const handleContinue = () => {
    router.push(nextPath);
  };

  return (
    <div className="space-y-4">
      <PartNavigationHeader
        partNumber={partNumber}
        sessionId={sessionId}
        partStatus={PartStatus.BYPASSED}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="max-w-md w-full p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <SkipForward className="h-8 w-8 text-muted-foreground" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Phần {partNumber} đã được bỏ qua</h2>
            <p className="text-muted-foreground text-sm">
              Phần luyện tập này không được bao gồm trong cài đặt của bạn. 
              Bạn có thể quay lại trang tổng quan để xem các phần còn lại.
            </p>
          </div>

          <div className="flex gap-4 w-full justify-center">
            <Button onClick={handleGoBack} variant="outline" size="md" startIcon={<ArrowLeft />}>
              Quay lại tổng quan
            </Button>
            <Button 
              onClick={handleContinue} 
              variant="success" 
              size="md" 
              endIcon={nextPart ? <ArrowRight /> : <CheckCircle />}
            >
              {nextPart ? `Tiếp theo: Part ${nextPart}` : 'Xem kết quả'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
