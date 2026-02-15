'use client';

import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

interface QuestionStepperProps {
  totalQuestions: number;
  currentQuestionIndex: number;
  answeredQuestions: boolean[];
  onStepClick?: (index: number) => void;
}

export function QuestionStepper({
  totalQuestions,
  currentQuestionIndex,
  answeredQuestions,
  onStepClick,
}: QuestionStepperProps) {
  return (
    <div className="w-full mb-6">
      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: totalQuestions }).map((_, i) => {
          const isCompleted = answeredQuestions[i];
          const isCurrent = i === currentQuestionIndex;
          const isFuture = i > currentQuestionIndex;

          return (
            <button
              key={i}
              onClick={() => onStepClick?.(i)}
              disabled={!onStepClick}
              className={cn(
                'flex items-center gap-2 group outline-none',
                i < totalQuestions - 1 && 'after:content-[\"\"] after:w-8 after:h-0.5 after:rounded-full after:transition-colors after:duration-300',
                isCompleted ? 'after:bg-emerald-500' : 'after:bg-muted/40'
              )}
            >
              {/* Question indicator */}
              <div
                className={cn(
                  'relative flex items-center justify-center w-9 h-9 rounded-lg font-semibold text-sm transition-all duration-300 border-2',
                  'group-hover:scale-105 group-active:scale-95',
                  isCompleted
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm group-hover:bg-emerald-600 group-hover:border-emerald-600'
                    : isCurrent
                      ? 'bg-primary border-primary text-white shadow-md shadow-primary/20 scale-110'
                      : 'bg-background border-border text-muted-foreground/50 group-hover:border-primary/50 group-hover:text-primary'
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 size={18} strokeWidth={2.5} />
                ) : (
                  <span>{i + 1}</span>
                )}
                
                {/* Pulse ring for current question */}
                {isCurrent && (
                  <span className="absolute inset-0 rounded-lg border-2 border-primary animate-ping opacity-20" />
                )}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Question counter */}
      <div className="text-center mt-3">
        <p className="text-sm font-medium text-muted-foreground">
          Câu hỏi <span className="text-primary font-bold">{currentQuestionIndex + 1}</span> trên {totalQuestions}
        </p>
      </div>
    </div>
  );
}
