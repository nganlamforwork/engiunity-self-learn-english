'use client';

import { Button } from '@/components/ui/button';
import { useSubmitAndGradeAll } from '@/hooks/features/use-speaking-sessions';
import { GradingMode, PartStatus, SessionStatus, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface FinalGradingSectionProps {
  session: SpeakingSimulationSession;
}

export function FinalGradingSection({ session }: FinalGradingSectionProps) {
  const router = useRouter();
  const submitAndGradeAllMutation = useSubmitAndGradeAll();

  // Only show for FINAL mode
  if (session.gradingMode !== GradingMode.FINAL) {
    return null;
  }

  // Get selected part numbers as an array
  const selectedPartNumbers = Object.entries(session.selectedParts || {})
    .filter(([_, selected]) => selected)
    .map(([partNum]) => parseInt(partNum, 10))
    .sort((a, b) => a - b);

  // Check if all selected parts are DONE
  const allPartsDone = selectedPartNumbers.every((partNum) => {
    const status = partNum === 1 ? session.part1Status 
                 : partNum === 2 ? session.part2Status 
                 : session.part3Status;
    return status === PartStatus.DONE;
  });

  // Don't show if not all parts are done, or if already completed
  if (selectedPartNumbers.length === 0 || !allPartsDone || session.overallStatus === SessionStatus.COMPLETED) {
    return null;
  }

  const handleSubmitAndGrade = async () => {
    try {
      await submitAndGradeAllMutation.mutateAsync(session.id);
      // Refresh the page to show results
      router.refresh();
    } catch (error) {
      // Error is handled by the mutation hook
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-8 text-center space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2 text-success">
          <CheckCircle2 className="h-6 w-6" />
          <div className="text-2xl font-black">Sẵn sàng chấm điểm!</div>
        </div>
        <div className="text-base text-muted-foreground">
          Bạn đã hoàn thành tất cả {selectedPartNumbers.length} phần được chọn. Nhấn nút bên dưới để chấm điểm tổng hợp.
        </div>
      </div>

      <Button
        variant="success"
        size="lg"
        onClick={handleSubmitAndGrade}
        isLoading={submitAndGradeAllMutation.isPending}
        startIcon={<Sparkles className="h-5 w-5" />}
      >
        Chấm điểm tổng hợp
      </Button>
    </div>
  );
}
