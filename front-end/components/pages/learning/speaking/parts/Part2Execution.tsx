'use client';

import { GradingResultsDialog } from '@/components/pages/learning/speaking/parts/GradingResultsDialog';
import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useGradePart, usePartDetails, useSubmitPart, useSubmitResponse } from '@/hooks/features/use-part-operations';
import { useSimulationSession } from '@/hooks/features/use-simulation-sessions';
import { PartStatus } from '@/types/speaking-simulation';
import { Loader2, Pause, Play, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Part2ExecutionProps {
  sessionId: string;
}

export function Part2Execution({ sessionId }: Part2ExecutionProps) {
  const router = useRouter();
  const { data: session } = useSimulationSession(sessionId);
  const { data: partDetails, isLoading } = usePartDetails(sessionId, 2);
  const submitResponseMutation = useSubmitResponse();
  const submitMutation = useSubmitPart();
  const gradeMutation = useGradePart();

  const [preparationNotes, setPreparationNotes] = useState('');
  const [mainResponse, setMainResponse] = useState('');
  const [showGrading, setShowGrading] = useState(false);

  // Timer state
  const [timeSeconds, setTimeSeconds] = useState(60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  if (isLoading || !session) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!partDetails) return null;

  const handleSubmit = async () => {
    try {
      // Step 1: Save response
      await submitResponseMutation.mutateAsync({
        sessionId,
        request: {
          partNumber: 2,
          responseText: mainResponse,
          preparationNotes,
        },
      });

      // Step 2: Submit part (mark as DONE)
      await submitMutation.mutateAsync({
        sessionId,
        partNumber: 2,
        request: {
          partNumber: 2,
          part2Response: {
            preparationNotes,
            mainResponse,
          },
        },
      });

      // Step 3: Trigger grading
      await gradeMutation.mutateAsync({
        sessionId,
        partNumber: 2,
      });

      setShowGrading(true);
    } catch (error) {
      console.error('Failed to submit and grade:', error);
    }
  };

  const handleGrade = async () => {
    await gradeMutation.mutateAsync({
      sessionId,
      partNumber: 2,
    });
    setShowGrading(true);
  };

  const isPending = partDetails.status === PartStatus.PENDING;
  const isDoing = partDetails.status === PartStatus.DOING;
  const isDone = partDetails.status === PartStatus.DONE;
  const isMarked = partDetails.status === PartStatus.MARKED;
  const wordCount = mainResponse.trim().split(/\s+/).filter(Boolean).length;

  const getWordCountColor = () => {
    if (wordCount === 0) return 'text-muted-foreground';
    if (wordCount < 150) return 'text-destructive';
    if (wordCount < 200) return 'text-yellow-500';
    if (wordCount <= 300) return 'text-emerald-500';
    return 'text-muted-foreground';
  };

  // Timer color logic
  const getTimerColor = () => {
    if (timeSeconds >= 0) return 'text-primary';
    if (timeSeconds >= -30) return 'text-yellow-600 dark:text-yellow-500';
    return 'text-destructive';
  };

  const formatTime = (seconds: number) => {
    const absSeconds = Math.abs(seconds);
    const mins = Math.floor(absSeconds / 60);
    const secs = absSeconds % 60;
    const sign = seconds < 0 ? '-' : '';
    return `${sign}${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Part Navigation Header */}
      <PartNavigationHeader
        partNumber={2}
        sessionId={sessionId}
        partStatus={partDetails.status}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      {/* Cue Card */}
      <Card className="border-primary bg-primary/5 p-4">
        <h3 className="mb-3 font-semibold text-primary">Topic</h3>
        <p className="mb-4 text-base">{partDetails.cueCard?.instructions}</p>
        <div className="space-y-2">
          <p className="text-sm font-medium">You should say:</p>
          <ul className="space-y-1 pl-5">
            {partDetails.cueCard?.bulletPoints.map((bullet, idx) => (
              <li key={idx} className="list-disc text-sm">{bullet}</li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Preparation Timer */}
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">Preparation Time</h3>
          <div className="flex items-center gap-4">
            <span className={`text-3xl font-bold tabular-nums ${getTimerColor()}`}>
              {formatTime(timeSeconds)}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsRunning(!isRunning)}
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setTimeSeconds(60);
                  setIsRunning(false);
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

      {/* Preparation Notes */}
      <Card className="p-6">
        <h3 className="mb-3 font-semibold">Preparation Notes (Private)</h3>
        <p className="mb-3 text-sm text-muted-foreground">
          These notes are for your preparation only and will not be graded.
        </p>
        <Textarea
          value={preparationNotes}
          onChange={(e) => setPreparationNotes(e.target.value)}
          placeholder="Take notes here..."
          className="min-h-[150px] font-mono text-sm"
          disabled={isDone || isMarked}
        />
      </Card>

      {/* Main Response */}
      <Card className="p-6">
        <h3 className="mb-3 font-semibold">Your Response</h3>
        <p className="mb-3 text-sm text-muted-foreground">
          Write your response (recommended 200-300 words)
        </p>
        <Textarea
          value={mainResponse}
          onChange={(e) => setMainResponse(e.target.value)}
          placeholder="Type your response here..."
          className="min-h-[250px]"
          disabled={isDone || isMarked}
        />
        <div className="mt-2 flex justify-end items-center gap-2 text-sm font-medium">
          <span className={getWordCountColor()}>{wordCount} words</span>
          <span className="text-muted-foreground">(Target: 200-300 words)</span>
        </div>
      </Card>

      <div className="flex justify-end gap-3">

        
        {(isPending || isDoing) && (
          <Button
            onClick={handleSubmit}
            disabled={!mainResponse.trim() || submitMutation.isPending || gradeMutation.isPending}
          >
            {(submitMutation.isPending || gradeMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit & Grade Part 2
          </Button>
        )}

        {isDone && (
          <Button
            onClick={handleGrade}
            disabled={gradeMutation.isPending}
          >
            {gradeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Grade This Part
          </Button>
        )}

        {isMarked && (
          <Button
            variant="success"
            onClick={() => setShowGrading(true)}
          >
            View Grading Results
          </Button>
        )}
      </div>

      {partDetails.grading && (
        <GradingResultsDialog
          open={showGrading}
          onOpenChange={setShowGrading}
          grading={partDetails.grading}
          onContinue={() => router.push(`/learning/speaking/simulation/sessions/${sessionId}`)}
        />
      )}
    </div>
  );
}
