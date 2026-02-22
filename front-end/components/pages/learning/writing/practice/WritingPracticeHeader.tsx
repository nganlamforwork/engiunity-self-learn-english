"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Expand, Pause, Play, Send, Shrink } from "lucide-react";
import React from "react";

interface WritingPracticeHeaderProps {
  timerText: string;
  isRunning: boolean;
  mode: "MOCK_TEST" | "PRACTICE";
  hasStarted: boolean;
  onStart: () => void;
  onPauseResume: () => void;
  onSubmit: () => void;
  onAbandon: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
  isSubmitting: boolean;
  isStarting?: boolean;
  highlightStart?: boolean;
}

export const WritingPracticeHeader: React.FC<WritingPracticeHeaderProps> = ({
  timerText,
  isRunning,
  mode,
  hasStarted,
  onStart,
  onPauseResume,
  onSubmit,
  onAbandon,
  onFullscreen,
  isFullscreen,
  isSubmitting,
  isStarting,
  highlightStart,
}) => {
  return (
    <header className="h-16 border-b bg-card px-6 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <h1 className="font-bold text-lg hidden md:block">Writing Practice</h1>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4">
        {!hasStarted ? (
          <Button
            onClick={onStart}
            size="md"
            disabled={isStarting}
            isLoading={isStarting}
            className={cn(
              "transition-all duration-300",
              highlightStart && "ring-4 ring-destructive ring-offset-2 ring-offset-background shadow-destructive animate-pulse"
            )}
            startIcon={<Play className="h-5 w-5" />}
          >
            Bắt đầu làm bài
          </Button>
        ) : (
          <>
            <div className={cn(
              "px-4 py-1.5 rounded-full text-xl font-bold border-2 transition-all",
              highlightStart && !isRunning
                ? "border-destructive text-destructive bg-destructive-subtle shadow-sm shadow-destructive-subtle animate-pulse"
                : "border-primary text-primary bg-primary-subtle"
            )}>
              {timerText}
            </div>
            
            {mode === "PRACTICE" && (
              <Button
                variant={highlightStart && !isRunning ? "destructive" : "secondary"}
                mode={highlightStart && !isRunning ? "subtle" : "solid"}
                size="icon"
                onClick={onPauseResume}
                className={cn(highlightStart && !isRunning && "animate-pulse ring-2 ring-destructive ring-offset-2 ring-offset-background")}
              >
                {isRunning ? <Pause size={20} /> : <Play size={20} />}
              </Button>
            )}
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          onClick={onFullscreen}
          title={isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
          startIcon={isFullscreen ? <Shrink  size={20} /> : <Expand size={20} />}
        >
          {isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
        </Button>
        
        {hasStarted && (
           <Button
             variant="destructive"
             mode="subtle"
             onClick={onAbandon}
           >
             Bỏ cuộc
           </Button>
        )}

        <Button
          onClick={onSubmit}
          disabled={isSubmitting || !hasStarted}
          isLoading={isSubmitting}
          startIcon={<Send className="h-4 w-4" />}
        >
          Nộp bài
        </Button>
      </div>
    </header>
  );
};
