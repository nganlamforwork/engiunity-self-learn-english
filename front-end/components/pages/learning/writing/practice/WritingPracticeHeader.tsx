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
              highlightStart && "ring-4 ring-destructive/80 ring-offset-2 ring-offset-background shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse"
            )}
            startIcon={<Play className="h-5 w-5" />}
          >
            Bắt đầu làm bài
          </Button>
        ) : (
          <>
            <div className={cn(
              "px-4 py-1.5 rounded-full font-mono text-xl font-bold border-2 transition-colors",
              mode === "MOCK_TEST" 
                ? "border-primary text-primary bg-primary/10" 
                : "border-secondary text-secondary bg-secondary/10"
            )}>
              {timerText}
            </div>
            
            {mode === "PRACTICE" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onPauseResume}
                className="rounded-full"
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
        
        <Button
          onClick={onSubmit}
          disabled={isSubmitting || !hasStarted}
          isLoading={isSubmitting}
          className="font-bold px-6"
          startIcon={<Send className="h-4 w-4" />}
        >
          Nộp bài
        </Button>
      </div>
    </header>
  );
};
