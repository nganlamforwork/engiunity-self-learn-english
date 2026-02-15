'use client';

import { GradingResultsDialog } from '@/components/pages/learning/speaking/parts/GradingResultsDialog';
import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { QuestionStepper } from '@/components/pages/learning/speaking/parts/QuestionStepper';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  useGradePart,
  usePartDetails,
  useSubmitPart,
  useSubmitResponse,
} from '@/hooks/features/use-part-operations';
import { useSimulationSession } from '@/hooks/features/use-simulation-sessions';
import { PartStatus } from '@/types/speaking-simulation';
import { ArrowRight, ChevronLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PartSkippedView } from './PartSkippedView';

interface Part1ExecutionProps {
  sessionId: string;
}

export function Part1Execution({ sessionId }: Part1ExecutionProps) {
  const router = useRouter();
  const { data: session } = useSimulationSession(sessionId);
  const { data: partDetails, isLoading } = usePartDetails(sessionId, 1);
  const submitResponseMutation = useSubmitResponse();
  const submitMutation = useSubmitPart();
  const gradeMutation = useGradePart();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [showGrading, setShowGrading] = useState(false);

  // Initialize responses from existing data
  useEffect(() => {
    if (partDetails?.currentResponses) {
      const initialResponses: Record<string, string> = {};
      partDetails.currentResponses.forEach((resp) => {
        initialResponses[resp.questionId] = resp.responseText;
      });
      setResponses(initialResponses);
    }
  }, [partDetails?.currentResponses]);

  if (isLoading || !session) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!partDetails || !partDetails.questions || partDetails.questions.length === 0 || partDetails.status === PartStatus.BYPASSED) {
    return <PartSkippedView sessionId={sessionId} partNumber={1} />;
  }

  const currentQuestion = partDetails.questions[currentQuestionIndex];
  const totalQuestions = partDetails.questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isPending = partDetails.status === PartStatus.PENDING;
  const isDone = partDetails.status === PartStatus.DONE;
  const isMarked = partDetails.status === PartStatus.MARKED;

  // Track which questions have been answered
  const answeredQuestions = partDetails.questions.map(
    (q) => !!responses[q.id]?.trim()
  );
  const currentAnswered = !!responses[currentQuestion.id]?.trim();

  const handleResponseChange = (text: string) => {
    setResponses((prev) => ({ ...prev, [currentQuestion.id]: text }));
  };

  const handleNext = async () => {
    try {
      // Save current question's response
      await submitResponseMutation.mutateAsync({
        sessionId,
        request: {
          partNumber: 1,
          questionId: currentQuestion.id,
          responseText: responses[currentQuestion.id] || '',
        },
      });

      // Move to next question
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Failed to save response:', error);
      // Error handling - could show toast notification here
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      // Step 1: Save final question's response
      await submitResponseMutation.mutateAsync({
        sessionId,
        request: {
          partNumber: 1,
          questionId: currentQuestion.id,
          responseText: responses[currentQuestion.id] || '',
        },
      });

      // Step 2: Submit part (mark as DONE)
      const responseArray = partDetails.questions?.map((q) => ({
        questionId: q.id,
        responseText: responses[q.id] || '',
      }));

      await submitMutation.mutateAsync({
        sessionId,
        partNumber: 1,
        request: { partNumber: 1, responses: responseArray },
      });

      // Step 3: Trigger grading
      await gradeMutation.mutateAsync({
        sessionId,
        partNumber: 1,
      });

      setShowGrading(true);
    } catch (error) {
      console.error('Failed to submit and grade:', error);
      // If grading fails but submit succeeded, user can retry grading
    }
  };

  const handleGrade = async () => {
    await gradeMutation.mutateAsync({
      sessionId,
      partNumber: 1,
    });
    setShowGrading(true);
  };

  const wordCount = responses[currentQuestion.id]
    ? responses[currentQuestion.id].trim().split(/\s+/).filter(Boolean).length
    : 0;

  const getWordCountColor = () => {
    if (wordCount === 0) return 'text-muted-foreground';
    if (wordCount < 10) return 'text-destructive';
    if (wordCount < 20) return 'text-yellow-500';
    if (wordCount <= 40) return 'text-emerald-500';
    return 'text-muted-foreground';
  };

  return (
    <div className="space-y-4">
      {/* Part Navigation Header */}
      <PartNavigationHeader
        partNumber={1}
        sessionId={sessionId}
        partStatus={partDetails.status}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      {/* Question Stepper */}
      {(isPending || partDetails.status === PartStatus.DOING) && (
        <QuestionStepper
          totalQuestions={totalQuestions}
          currentQuestionIndex={currentQuestionIndex}
          answeredQuestions={answeredQuestions}
        />
      )}

      {/* Current Question Card */}
      <div className="space-y-4">
        {/* Question */}
        <div>
          <span className="text-sm font-medium text-muted-foreground">
            Câu hỏi {currentQuestionIndex + 1} trên {totalQuestions}
          </span>
          <p className="text-lg font-semibold">{currentQuestion.questionText}</p>
        </div>

        {/* Answer */}
        <div className="space-y-2">
          <Textarea
            value={responses[currentQuestion.id] || ''}
            onChange={(e) => handleResponseChange(e.target.value)}
            placeholder="Nhập câu trả lời của bạn tại đây..."
            className="min-h-[150px]"
            disabled={isDone || isMarked}
          />

          <div className="flex justify-end items-center gap-2 text-sm font-medium">
            <span className={getWordCountColor()}>{wordCount} từ</span>
            <span className="text-muted-foreground">(Mục tiêu: 20-40 từ)</span>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {isPending && currentQuestionIndex > 0 && (
            <Button variant="outline" size="sm" onClick={handlePrevious}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Câu trước
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          {(isPending || partDetails.status === PartStatus.DOING) && !isLastQuestion && (
            <Button 
              size="sm"
              onClick={handleNext} 
              disabled={!currentAnswered || submitResponseMutation.isPending} 
              endIcon={<ArrowRight className="ml-2 h-4 w-4" />}
            >
              {submitResponseMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Lưu câu {currentQuestionIndex + 1} & Tiếp theo
            </Button>
          )}

          {(isPending || partDetails.status === PartStatus.DOING) && isLastQuestion && (
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!currentAnswered || submitMutation.isPending || gradeMutation.isPending}
            >
              {(submitMutation.isPending || gradeMutation.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Nộp bài & Chấm điểm Part 1
            </Button>
          )}

          {isDone && (
            <Button size="sm" onClick={handleGrade} disabled={gradeMutation.isPending}>
              {gradeMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Chấm điểm phần này
            </Button>
          )}

          {isMarked && (
            <Button size="sm" variant="success" onClick={() => setShowGrading(true)}>
              Xem kết quả chấm bài
            </Button>
          )}
        </div>
      </div>

      {partDetails.grading && (
        <GradingResultsDialog
          open={showGrading}
          onOpenChange={setShowGrading}
          grading={partDetails.grading}
          onContinue={() =>
            router.push(`/learning/speaking/simulation/sessions/${sessionId}`)
          }
        />
      )}
    </div>
  );
}
