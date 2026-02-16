'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-700">
      <CardHeader className="text-center pb-3">
        <div className="flex items-center justify-center gap-2 mb-2">
          <CheckCircle2 className="h-6 w-6 text-success" />
          <CardTitle className="text-2xl font-black text-primary">Sẵn sàng chấm điểm!</CardTitle>
        </div>
        <CardDescription className="text-base">
          Bạn đã hoàn thành tất cả {selectedPartNumbers.length} phần được chọn. Nhấn nút bên dưới để chấm điểm tổng hợp.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pt-2">
        <div className="grid grid-cols-3 gap-4 w-full max-w-md">
          {selectedPartNumbers.map((partNum) => {
            const status = partNum === 1 ? session.part1Status 
                         : partNum === 2 ? session.part2Status 
                         : session.part3Status;
            return (
              <div 
                key={partNum} 
                className="flex flex-col items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20"
              >
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm font-semibold">Part {partNum}</span>
                <span className="text-xs text-muted-foreground capitalize">{status}</span>
              </div>
            );
          })}
        </div>

        <Button
          variant="success"
          size="lg"
          className="h-14 px-12 rounded-xl font-black text-lg shadow-xl shadow-success/30 hover:scale-[1.02] active:scale-95 transition-all mt-2"
          onClick={handleSubmitAndGrade}
          isLoading={submitAndGradeAllMutation.isPending}
          startIcon={<Sparkles className="h-5 w-5" />}
        >
          Chấm điểm tổng hợp
        </Button>

        <p className="text-xs text-muted-foreground text-center max-w-md">
          Hệ thống sẽ đánh giá tất cả các phần cùng lúc và tính điểm tổng hợp cho bạn.
        </p>
      </CardContent>
    </Card>
  );
}
