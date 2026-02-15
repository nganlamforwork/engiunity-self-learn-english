'use client';

import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { PostGradingTabs } from '@/components/pages/learning/speaking/parts/PostGradingTabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TTSButton } from '@/components/ui/tts-button';
import { useGradePart, usePartDetails, useSubmitPart, useSubmitResponse } from '@/hooks/features/use-part-operations';
import { useSimulationSession } from '@/hooks/features/use-simulation-sessions';
import { cn } from '@/lib/utils';
import { PartStatus } from '@/types/speaking-simulation';
import { CheckCircle2, Loader2, PanelLeftClose, PanelLeftOpen, Pause, PenLine, Play, RotateCcw, StickyNote } from 'lucide-react';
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

  const [preparationNotes, setPreparationNotes] = useState('');
  const [mainResponse, setMainResponse] = useState('');
  const [showGrading, setShowGrading] = useState(false);
  const [isNotesCollapsed, setIsNotesCollapsed] = useState(false);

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

  if (!partDetails || !partDetails.cueCard || partDetails.status === PartStatus.BYPASSED) {
    return <PartSkippedView sessionId={sessionId} partNumber={2} />;
  }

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
    } catch (err) {
      // Error is handled by hooks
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

      {isMarked ? (
        <PostGradingTabs 
          partNumber={2}
          partDetails={partDetails}
          grading={partDetails.grading!}
        />
      ) : (
        <>
          {/* Completion Section */}
          {mainResponse.trim() !== '' && partDetails?.status !== PartStatus.MARKED && (
            <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex items-center gap-3 text-success font-bold text-xl">
                <CheckCircle2 className="h-7 w-7" />
                Bạn đã hoàn thiện phần trả lời!
              </div>
              <Button 
                variant="success" 
                size="lg" 
                className="h-14 px-10 rounded-xl font-black text-lg shadow-xl shadow-success/20 hover:scale-[1.02] active:scale-95 transition-all"
                onClick={handleSubmit}
                isLoading={submitMutation.isPending || gradeMutation.isPending}
              >
                Chấm điểm ngay
              </Button>
            </div>
          )}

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
          <div className="flex items-center justify-between bg-muted/30 p-4 rounded-lg border">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsNotesCollapsed(!isNotesCollapsed)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              {isNotesCollapsed ? (
                <>
                  <PanelLeftOpen className="h-4 w-4" />
                  <span>Hiện ghi chú chuẩn bị</span>
                </>
              ) : (
                <>
                  <PanelLeftClose className="h-4 w-4" />
                  <span>Ẩn ghi chú chuẩn bị</span>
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
                  variant="outline"
                  size="icon"
                  onClick={() => setIsRunning(!isRunning)}
                  className={isRunning ? "text-yellow-500 border-yellow-500/50" : "text-emerald-500 border-emerald-500/50"}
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
          <div className="flex flex-col lg:flex-row items-start">
            {/* Preparation Notes - Smooth Collapse Wrapper */}
            <div
              className={cn(
                "transition-all duration-500 ease-in-out overflow-hidden flex shrink-0",
                isNotesCollapsed
                  ? "w-0 opacity-0 mr-0"
                  : "w-full lg:w-80 opacity-100 lg:mr-6 mb-6 lg:mb-0"
              )}
            >
              <Card className="w-full border-l-4 border-l-amber-500/40 bg-amber-50/5 dark:bg-amber-900/5 overflow-hidden shadow-sm">
                <div className="p-4 border-b bg-amber-500/5 flex items-center gap-2">
                  <StickyNote className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h3 className="font-bold text-xs uppercase tracking-wider text-amber-700 dark:text-amber-300">Ghi chú chuẩn bị</h3>
                </div>
                <div className="p-5 space-y-3 min-w-[320px]">
                  <p className="text-[11px] font-medium text-amber-600/70 dark:text-amber-400/60 uppercase">
                    Ghi chú riêng tư • Không tính điểm
                  </p>
                  <Textarea
                    value={preparationNotes}
                    onChange={(e) => setPreparationNotes(e.target.value)}
                    placeholder="Take notes here..."
                    className="min-h-[300px] font-mono text-sm resize-none bg-transparent border-none focus-visible:ring-0 p-0 placeholder:text-amber-900/20 dark:placeholder:text-amber-100/20 leading-relaxed"
                    disabled={isMarked}
                  />
                </div>
              </Card>
            </div>

            {/* Main Response */}
            <Card className="flex-1 w-full overflow-hidden shadow-md group transition-all duration-500 hover:shadow-lg ring-1 ring-border/50">
              <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-primary" />
                  <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mr-2">Đáp án của bạn</h3>
                  {mainResponse.trim().split(/\s+/).filter(Boolean).length >= 150 && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-in fade-in slide-in-from-right-2 hidden sm:inline">
                      ✨ Bạn đã hoàn tất phần trả lời, hãy nộp bài ngay!
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">Đếm từ trực tiếp</span>
                </div>
              </div>

              <div className="p-8">
                <Textarea
                  value={mainResponse}
                  onChange={(e) => setMainResponse(e.target.value)}
                  placeholder="Bắt đầu viết đáp án của bạn tại đây..."
                  className="min-h-[400px] text-xl md:text-2xl font-serif leading-[1.8] focus-visible:ring-0 ring-offset-0 border-none px-0 py-0 resize-none transition-all placeholder:text-muted-foreground/20"
                  disabled={isMarked}
                />

                <div className="mt-8 flex justify-between items-center border-t pt-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">Trạng thái</span>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${wordCount >= 200 && wordCount <= 300 ? 'bg-emerald-500' : 'bg-muted-foreground/30'}`} />
                      <span className="text-xs font-semibold">{wordCount >= 200 && wordCount <= 300 ? 'Đã đạt mục tiêu' : 'Đang thực hiện'}</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-0.5">Tiến độ hiện tại</p>
                      <span className={`text-2xl font-black tabular-nums ${getWordCountColor()}`}>
                        {wordCount}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground ml-1">từ</span>
                    </div>
                    <div className="h-8 w-px bg-border" />
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-0.5">Mục tiêu Part 2</p>
                      <span className="text-sm font-bold text-muted-foreground">200-300 từ</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="flex justify-end gap-3">
            {(isPending || isDoing || isDone) && mainResponse.trim() === '' && (
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!mainResponse.trim() || submitMutation.isPending || gradeMutation.isPending}
              >
                {(submitMutation.isPending || gradeMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Nộp bài & Chấm điểm Part 2
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
