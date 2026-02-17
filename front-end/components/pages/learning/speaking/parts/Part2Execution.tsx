'use client';

import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { PostGradingTabs } from '@/components/pages/learning/speaking/parts/PostGradingTabs';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TTSButton } from '@/components/ui/tts-button';
import { useGradePart, usePartDetails, useSimulationSession, useSubmitAndGradeAll, useSubmitPart, useSubmitResponse } from '@/hooks/features/use-speaking-sessions';
import { getNextPartToExecute, getPartPath } from '@/lib/speaking-utils';
import { cn } from '@/lib/utils';
import { GradingMode, PartStatus } from '@/types/speaking-simulation';
import { AlertCircle, ArrowRight, Loader2, PanelLeftClose, PanelLeftOpen, Pause, PenLine, Play, RotateCcw, Send, StickyNote } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PartSkippedView } from './PartSkippedView';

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
  const submitAndGradeAllMutation = useSubmitAndGradeAll();

  const [preparationNotes, setPreparationNotes] = useState('');
  const [mainResponse, setMainResponse] = useState('');
  const [isNotesCollapsed, setIsNotesCollapsed] = useState(false);
  const [isGrading, setIsGrading] = useState(false);

  // Timer state
  const [timeSeconds, setTimeSeconds] = useState(60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (partDetails?.preparationNotes) {
      setPreparationNotes(partDetails.preparationNotes);
    }
    if (partDetails?.mainResponse) {
      setMainResponse(partDetails.mainResponse);
    }
  }, [partDetails?.preparationNotes, partDetails?.mainResponse]);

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

  if (!partDetails || !partDetails.cueCard || partDetails.status === PartStatus.BYPASSED) {
    return <PartSkippedView sessionId={sessionId} partNumber={2} />;
  }

  const handleSubmit = async () => {
    try {
      if (session?.gradingMode === GradingMode.PER_PART) {
        setIsGrading(true);
      }
      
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

      // Step 3: Conditionally trigger grading based on mode
      const isPerPartMode = session?.gradingMode === 'PER_PART';
      
      if (isPerPartMode) {
        // PER_PART mode: Grade immediately
        await gradeMutation.mutateAsync({
          sessionId,
          partNumber: 2,
        });
      } else {
        // FINAL mode: Check for next part to execute
        const nextPart = getNextPartToExecute(session, 2);
        if (nextPart) {
          router.push(getPartPath(sessionId, nextPart));
        } else {
          // This is the last selected part, trigger overall grading
          await submitAndGradeAllMutation.mutateAsync(sessionId);
          router.push(`/learning/speaking/simulation/sessions/${sessionId}/result`);
        }
      }
    } catch (err) {
      // Error is handled by hooks
    } finally {
      setIsGrading(false);
    }
  };

  const handleGrade = async () => {
    await gradeMutation.mutateAsync({
      sessionId,
      partNumber: 2,
    });
  };

  const isPending = partDetails.status === PartStatus.PENDING;
  const isDoing = partDetails.status === PartStatus.DOING;
  const isDone = partDetails.status === PartStatus.DONE;
  const isMarked = partDetails.status === PartStatus.MARKED;
  const wordCount = mainResponse.trim().split(/\s+/).filter(Boolean).length;

  const getWordCountColor = () => {
    if (wordCount === 0) return 'text-muted-foreground';
    if (wordCount < 150) return 'text-destructive';
    if (wordCount < 100) return 'text-warning';
    if (wordCount <= 250) return 'text-success';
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
    <div className="space-y-4">
      {/* Part Navigation Header */}
      <PartNavigationHeader
        partNumber={2}
        sessionId={sessionId}
        partStatus={partDetails.status}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      {isGrading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4 animate-in fade-in duration-500">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-primary">Đang chấm điểm Part 2...</h3>
            <p className="text-muted-foreground text-sm">Hệ thống AI đang phân tích bài nói của bạn. Vui lòng đợi trong giây lát.</p>
          </div>
        </div>
      ) : isMarked && partDetails.grading ? (
        <PostGradingTabs 
          partNumber={2}
          partDetails={partDetails}
          grading={partDetails.grading}
        />
      ) : (
        <>
          {/* Completion Section */}

          {/* Cue Card */}
          <Card className="border-primary bg-primary/5 p-4">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-semibold text-primary">Topic</h3>
              <TTSButton text={partDetails.cueCard?.instructions || ''}/>
            </div>
            <p className="mb-4 text-base">{partDetails.cueCard?.instructions}</p>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground italic">You should say:</p>
              <ul className="space-y-1 pl-5">
                {partDetails.cueCard?.bulletPoints.map((bullet, idx) => (
                  <li key={idx} className="list-disc text-sm">{bullet}</li>
                ))}
              </ul>
            </div>
          </Card>

          {/* Controls: Collapse & Timer */}
          <div className="flex items-center justify-between bg-card p-4 rounded-xl border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsNotesCollapsed(!isNotesCollapsed)}
              startIcon={isNotesCollapsed ? (
                <PanelLeftOpen size={16} />
              ) : (
                <PanelLeftClose size={16} />
              )}
            >
              {isNotesCollapsed ? (
                <>
                  Hiện ghi chú
                </>
              ) : (
                <>
                  Ẩn ghi chú
                </>
              )}
            </Button>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground hidden sm:inline">Thời gian chuẩn bị</span>
                <span className={`text-2xl font-bold tabular-nums ${getTimerColor()}`}>
                  {formatTime(timeSeconds)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={isRunning? "warning": "info"}
                  size="icon"
                  onClick={() => setIsRunning(!isRunning)}
                  mode="subtle"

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

          {/* Main Content Area: Notes & Response */}
          <div className="flex flex-col lg:flex-row items-stretch">
            {/* Preparation Notes - Smooth Collapse Wrapper */}
            <div
              className={cn(
                "transition-all duration-500 ease-in-out overflow-hidden flex w-full",
                isNotesCollapsed
                  ? "w-0 opacity-0 mr-0"
                  : "lg:w-[400px] opacity-100 lg:mr-4 mb-4 lg:mb-0"
              )}
            >
              <Card variant="warning" className="h-full w-full flex flex-col">
                <CardTitle className="p-4 border-b flex items-start gap-2 text-warning border-warning">
                  <StickyNote size={20} />
                  <div className="space-y-1">
                  <h3 className="font-bold text-sm">Ghi chú chuẩn bị</h3>
                  <p className="text-xs font-medium">
                    Riêng tư • Không tính điểm
                  </p>
                  </div>
                </CardTitle>
                
                  <Textarea
                    value={preparationNotes}
                    onChange={(e) => setPreparationNotes(e.target.value)}
                    placeholder="Take notes here..."
                    className=" flex-1 text-sm text-foreground resize-none bg-transparent border-none focus-visible:ring-0 p-6"
                    disabled={isMarked}
                  />
              </Card>
            </div>

            {/* Main Response */}
            <Card className="flex-1 w-full overflow-hidden group transition-all duration-500 h-full flex flex-col">
              <CardTitle className="p-4 border-b flex items-center justify-between text-primary">
                <div className="flex items-center gap-2">
                  <PenLine size={18} />
                  <h3 className="font-bold text-sm">Đáp án của bạn</h3>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-baseline gap-1.5 text-right">
                      <span className="text-xs font-medium text-muted-foreground">Tiến độ:</span>
                      <span className={`text-lg font-black${getWordCountColor()}`}>
                        {wordCount}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">từ (Mục tiêu: 100-250)</span>
                    </div>
                  </div>
              </CardTitle>

              <Textarea
                  value={mainResponse}
                  onChange={(e) => setMainResponse(e.target.value)}
                  placeholder="Bắt đầu viết đáp án của bạn tại đây..."
                  className="min-h-[400px]  flex-1 text-sm text-foreground resize-none bg-transparent border-none focus-visible:ring-0 p-6"
                  disabled={isMarked}
                />
            </Card>
          </div>

          <div className="flex justify-end gap-3">
            {isDone || isMarked ? (
              <Button
                size="sm"
                variant="brandPrimary"
                onClick={() => {
                  const nextPart = getNextPartToExecute(session, 2);
                  if (nextPart) {
                    router.push(getPartPath(sessionId, nextPart));
                  } else {
                    router.push(`/learning/speaking/simulation/sessions/${sessionId}`);
                  }
                }}
                endIcon={<ArrowRight className="ml-2 h-4 w-4" />}
              >
                Tiếp theo
              </Button>
            ) : (
              <Button
                size="sm"
                variant={wordCount >= 100 ? "success" : "brandPrimary"}
                onClick={handleSubmit}
                disabled={wordCount < 100 || !mainResponse.trim() || submitMutation.isPending || gradeMutation.isPending || submitAndGradeAllMutation.isPending}
                startIcon={(submitMutation.isPending || gradeMutation.isPending || submitAndGradeAllMutation.isPending) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : wordCount < 100 ? <AlertCircle /> : <Send />}
              >
                {session?.gradingMode === 'PER_PART' ? 'Nộp bài & Chấm điểm Part 2' : 'Hoàn thành Part 2'}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
