"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Maximize2, Minimize2, Pause, Play, Send } from "lucide-react";
import React from "react";

interface WritingPracticeHeaderProps {
  timerText: string;
  isRunning: boolean;
  mode: "MOCK_TEST" | "PRACTICE";
  onPauseResume: () => void;
  onSubmit: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
  isSubmitting: boolean;
}

export const WritingPracticeHeader: React.FC<WritingPracticeHeaderProps> = ({
  timerText,
  isRunning,
  mode,
  onPauseResume,
  onSubmit,
  onFullscreen,
  isFullscreen,
  isSubmitting,
}) => {
  return (
    <header className="h-16 border-b bg-card px-6 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <h1 className="font-bold text-lg hidden md:block">Writing Practice</h1>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-4">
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
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onFullscreen}
          title={isFullscreen ? "Minimize" : "Fullscreen"}
        >
          {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
        </Button>
        
        <Button
          onClick={onSubmit}
          disabled={isSubmitting}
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
