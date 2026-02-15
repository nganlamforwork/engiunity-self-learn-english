'use client';

import { GradingResultsDialog } from '@/components/pages/learning/speaking/parts/GradingResultsDialog';
import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { QuestionStepper } from '@/components/pages/learning/speaking/parts/QuestionStepper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  useGradePart,
  usePartDetails,
  useSubmitPart,
} from '@/hooks/features/use-part-operations';
import { useSimulationSession } from '@/hooks/features/use-simulation-sessions';
import { PartStatus } from '@/types/speaking-simulation';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Part3ExecutionProps {
  sessionId: string;
}

export function Part3Execution({ sessionId }: Part3ExecutionProps) {
  const router = useRouter();
  const { data: session } = useSimulationSession(sessionId);
  const { data: partDetails, isLoading } = usePartDetails(sessionId, 3);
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

  if (!partDetails || !partDetails.questions) return null;

  const currentQuestion = partDetails.questions[currentQuestionIndex];
  const totalQuestions = partDetails.questions?.length || 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isPending = partDetails.status === PartStatus.PENDING;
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

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    const responseArray = partDetails.questions.map((q) => ({
      questionId: q.id,
      responseText: responses[q.id] || '',
    }));

    await submitMutation.mutateAsync({
      sessionId,
      partNumber: 3,
      request: { partNumber: 3, responses: responseArray },
    });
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

  return (
    <div className="space-y-6">
      {/* Part Navigation Header */}
      <PartNavigationHeader
        partNumber={3}
        sessionId={sessionId}
        partStatus={partDetails.status}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      {/* Question Stepper */}
      {isPending && (
        <QuestionStepper
          totalQuestions={totalQuestions}
          currentQuestionIndex={currentQuestionIndex}
          answeredQuestions={answeredQuestions}
        />
      )}

      {/* Current Question Card */}
      <Card className="p-6">
        <div className="mb-4">
          <span className="text-sm font-medium text-muted-foreground">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <p className="mt-2 text-lg font-semibold">{currentQuestion.questionText}</p>
        </div>

        <Textarea
          value={responses[currentQuestion.id] || ''}
          onChange={(e) => handleResponseChange(e.target.value)}
          placeholder="Type your answer here..."
          className="min-h-[200px]"
          disabled={isDone || isMarked}
        />

        <div className="mt-3 flex justify-between items-center text-sm text-muted-foreground">
          <span>{wordCount} words</span>
          <span className={wordCount >= 50 && wordCount <= 80 ? 'text-emerald-600' : ''}>
            Target: 50-80 words
          </span>
        </div>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">


          {isPending && currentQuestionIndex > 0 && (
            <Button variant="outline" onClick={handlePrevious}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          {isPending && !isLastQuestion && (
            <Button onClick={handleNext} disabled={!currentAnswered}>
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}

          {isPending && isLastQuestion && (
            <Button
              onClick={handleSubmit}
              disabled={!answeredQuestions.every((a) => a) || submitMutation.isPending}
            >
              {submitMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Submit Part 3
            </Button>
          )}

          {isDone && (
            <Button onClick={handleGrade} disabled={gradeMutation.isPending}>
              {gradeMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Grade This Part
            </Button>
          )}

          {isMarked && (
            <Button variant="success" onClick={() => setShowGrading(true)}>
              View Grading Results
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
