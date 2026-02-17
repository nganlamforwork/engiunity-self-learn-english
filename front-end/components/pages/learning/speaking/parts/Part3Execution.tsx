'use client';

import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { PostGradingTabs } from '@/components/pages/learning/speaking/parts/PostGradingTabs';
import { QuestionStepper } from '@/components/pages/learning/speaking/parts/QuestionStepper';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { TTSButton } from '@/components/ui/tts-button';
import { useGradePart, usePartDetails, useSimulationSession, useSubmitAndGradeAll, useSubmitPart, useSubmitResponse } from '@/hooks/features/use-speaking-sessions';
import { getNextPartToExecute, getPartPath } from '@/lib/speaking-utils';
import { GradingMode, PartStatus } from '@/types/speaking-simulation';
import { ArrowRight, CheckCircle2, ChevronLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PartSkippedView } from './PartSkippedView';

interface Part3ExecutionProps {
  sessionId: string;
}

export function Part3Execution({ sessionId }: Part3ExecutionProps) {
  const router = useRouter();
  const { data: session } = useSimulationSession(sessionId);
  const { data: partDetails, isLoading } = usePartDetails(sessionId, 3);
  const submitResponseMutation = useSubmitResponse();
  const submitMutation = useSubmitPart();
  const gradeMutation = useGradePart();
  const submitAndGradeAllMutation = useSubmitAndGradeAll();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isGrading, setIsGrading] = useState(false);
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
    return <PartSkippedView sessionId={sessionId} partNumber={3} />;
  }

  const currentQuestion = partDetails.questions[currentQuestionIndex];
  const totalQuestions = partDetails.questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isPending = partDetails.status === PartStatus.PENDING;
  const isDoing = partDetails.status === PartStatus.DOING;
  const isDone = partDetails.status === PartStatus.DONE;
  const isMarked = partDetails.status === PartStatus.MARKED;

  // Track which questions have been answered
  const answeredQuestions = partDetails.questions?.map(
    (q) => !!responses[q.id]?.trim()
  ) || [];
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
          partNumber: 3,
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
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      if (session?.gradingMode === GradingMode.PER_PART) {
        setIsGrading(true);
      }
      
      // Step 1: Save final question's response
      await submitResponseMutation.mutateAsync({
        sessionId,
        request: {
          partNumber: 3,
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
        partNumber: 3,
        request: { partNumber: 3, responses: responseArray },
      });

      // Step 3: Conditionally trigger grading based on mode
      const isPerPartMode = session?.gradingMode === GradingMode.PER_PART;
      
      if (isPerPartMode) {
        // PER_PART mode: Grade immediately
        await gradeMutation.mutateAsync({
          sessionId,
          partNumber: 3,
        });
        setShowGrading(true);
      } else {
        // FINAL mode: Check for next part to execute
        const nextPart = getNextPartToExecute(session, 3);
        if (nextPart) {
          router.push(getPartPath(sessionId, nextPart));
        } else {
          // This is the last selected part, trigger overall grading
          await submitAndGradeAllMutation.mutateAsync(sessionId);
          router.push(`/learning/speaking/simulation/sessions/${sessionId}/result`);
        }
      }
    } catch (error) {
      // Error is handled by hooks
    } finally {
      setIsGrading(false);
    }
  };

  const handleGrade = async () => {
    await gradeMutation.mutateAsync({
      sessionId,
      partNumber: 3,
    });
    setShowGrading(true);
  };

  const wordCount = responses[currentQuestion.id]
    ? responses[currentQuestion.id].trim().split(/\s+/).filter(Boolean).length
    : 0;

  const getWordCountColor = () => {
    if (wordCount === 0) return 'text-muted-foreground';
    if (wordCount < 30) return 'text-destructive';
    if (wordCount < 50) return 'text-warning';
    if (wordCount <= 80) return 'text-success';
    return 'text-muted-foreground';
  };

  return (
    <div className="space-y-4">
      {/* Part Navigation Header */}
      <PartNavigationHeader
        partNumber={3}
        sessionId={sessionId}
        partStatus={partDetails.status}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
        onNext={isMarked ? () => router.push(`/learning/speaking/simulation/sessions/${sessionId}/result`) : undefined}
        nextLabel={isMarked ? "Xem kết quả tổng hợp" : undefined}
        nextIcon={isMarked ? <ArrowRight className="h-4 w-4" /> : undefined}
      />

      {isGrading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4 animate-in fade-in duration-500">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-primary">Đang chấm điểm Part 3...</h3>
            <p className="text-muted-foreground text-sm">Hệ thống AI đang phân tích bài nói của bạn. Vui lòng đợi trong giây lát.</p>
          </div>
        </div>
      ) : isMarked ? (
        <div className="space-y-6">
          <PostGradingTabs 
            partNumber={3}
            partDetails={partDetails}
            grading={partDetails.grading!}
          />
        </div>
      ) : (
        <>
          {/* Question Stepper */}
          <QuestionStepper
            totalQuestions={totalQuestions}
            currentQuestionIndex={currentQuestionIndex}
            answeredQuestions={answeredQuestions}
            onStepClick={setCurrentQuestionIndex}
          />

          {/* Completion Section */}
          {answeredQuestions.every(Boolean) && partDetails?.status !== PartStatus.MARKED && (
            <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex items-center gap-3 text-success font-bold text-xl">
                <CheckCircle2 className="h-7 w-7" />
                Bạn đã hoàn thiện tất cả câu trả lời!
              </div>
              <Button 
                variant="success" 
                size="lg" 
                className="h-14 px-10 rounded-xl font-black text-lg shadow-xl shadow-success/20 hover:scale-[1.02] active:scale-95 transition-all"
                onClick={handleSubmit}
                isLoading={submitMutation.isPending || gradeMutation.isPending || submitAndGradeAllMutation.isPending}
              >
                {session?.gradingMode === 'PER_PART' ? 'Chấm điểm ngay' : 'Hoàn thành Part 3'}
              </Button>
            </div>
          )}

          {/* Current Question Card */}
          <div className="space-y-4">
            {/* Question */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Câu hỏi {currentQuestionIndex + 1} trên {totalQuestions}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-semibold">{currentQuestion.questionText}</p>
                <TTSButton text={currentQuestion.questionText} />
              </div>
            </div>

            {/* Answer */}
            <div className="space-y-2">
              <Textarea
                value={responses[currentQuestion.id] || ''}
                onChange={(e) => handleResponseChange(e.target.value)}
                placeholder="Nhập câu trả lời của bạn tại đây..."
                className="min-h-[200px]"
                disabled={isMarked}
              />

              <div className="flex justify-end items-center gap-2 text-sm font-medium">
                <span className={getWordCountColor()}>{wordCount} từ</span>
                <span className="text-muted-foreground">(Mục tiêu: 50-80 từ)</span>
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
              {(isPending || isDoing || isDone || isMarked) && !isLastQuestion && (
                <Button 
                  size="sm"
                  onClick={isDone || isMarked ? handleNext : handleNext} 
                  disabled={(!currentAnswered && !isDone && !isMarked) || submitResponseMutation.isPending} 
                  endIcon={<ArrowRight className="ml-2 h-4 w-4" />}
                >
                  {submitResponseMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isDone || isMarked ? 'Tiếp theo' : 'Lưu & Tiếp theo'}
                </Button>
              )}

              {(isPending || isDoing || isDone) && isLastQuestion && !answeredQuestions.every(Boolean) && (
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!currentAnswered || submitMutation.isPending || gradeMutation.isPending || submitAndGradeAllMutation.isPending}
                >
                  {(submitMutation.isPending || gradeMutation.isPending || submitAndGradeAllMutation.isPending) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Nộp bài & {session?.gradingMode === 'PER_PART' ? 'Chấm điểm' : 'Hoàn thành'} Part 3
                </Button>
              )}

              {isDone && !gradeMutation.isPending && !submitMutation.isPending && (
                <p className="text-xs text-muted-foreground italic absolute -bottom-6 right-0">
                   Có thể chỉnh sửa và nộp lại nếu chấm điểm lỗi
                </p>
              )}

            </div>
          </div>
        </>
      )}

    </div>
  );
}
