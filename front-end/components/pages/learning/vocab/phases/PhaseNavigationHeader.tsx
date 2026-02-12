import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Sparkles, FileText, Trophy, LucideIcon, CheckCircle } from 'lucide-react';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';
import { useRouter } from 'next/navigation';

interface PhaseNavigationHeaderProps {
  phase: SessionPhase;
  sessionId: string;
  onNext?: () => void;
  nextLoading?: boolean;
  nextDisabled?: boolean;
  nextLabel?: string;
  nextIcon?: React.ReactNode;
  
  onPrev?: () => void;
  prevDisabled?: boolean;
  prevLabel?: string;
  
  rightActions?: React.ReactNode;
}

const PHASE_ICONS: Record<SessionPhase, LucideIcon> = {
  [SessionPhase.DISCOVERY]: Sparkles,
  [SessionPhase.CONTEXTUALIZATION]: FileText,
  [SessionPhase.PRODUCTION]: Trophy,
};

export const PhaseNavigationHeader: React.FC<PhaseNavigationHeaderProps> = ({
  phase,
  sessionId,
  onNext,
  nextLoading,
  nextDisabled,
  nextLabel,
  nextIcon,
  onPrev,
  prevDisabled,
  prevLabel,
  rightActions
}) => {
  const router = useRouter();
  const metadata = SESSION_PHASE_METADATA[phase];
  const Icon = PHASE_ICONS[phase];

  const phases = Object.values(SessionPhase);
  const currentIndex = phases.indexOf(phase);
  
  const defaultOnPrev = () => {
    if (currentIndex > 0) {
      const prevPhase = phases[currentIndex - 1];
      router.push(`/learning/vocabulary/cam-method/sessions/${sessionId}/${prevPhase.toLowerCase()}`);
    }
  };

  const defaultOnNext = () => {
    if (currentIndex < phases.length - 1) {
      const nextPhase = phases[currentIndex + 1];
      router.push(`/learning/vocabulary/cam-method/sessions/${sessionId}/${nextPhase.toLowerCase()}`);
    }
  };

  return (
    <div className="flex items-center justify-between border-b pb-4 mb-6">
      <div className="flex items-center gap-3">
        <div className="bg-primary/5 p-2 rounded-lg text-primary/60 dark:bg-primary/20 dark:text-primary-foreground/80">
          <Icon size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight">{metadata.label}</h2>
          <p className="text-xs text-muted-foreground">{metadata.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {currentIndex > 0 && (
          <Button
            variant="outline"
            size="sm"
            startIcon={<ArrowLeft size={16} />}
            onClick={onPrev || defaultOnPrev}
            disabled={prevDisabled}
          >
            {prevLabel || `Quay lại: ${SESSION_PHASE_METADATA[phases[currentIndex - 1]].title}`}
          </Button>
        )}

        {rightActions}

        {currentIndex < phases.length - 1 ? (
          <Button
            variant="brandPrimary"
            size="sm"
            className="h-9 gap-2 shadow-sm font-bold"
            onClick={onNext || defaultOnNext}
            isLoading={nextLoading}
            disabled={nextDisabled}
            endIcon={nextIcon || <ArrowRight size={16} />}
          >
            {nextLabel || `Tiếp theo: ${SESSION_PHASE_METADATA[phases[currentIndex + 1]].title}`}
          </Button>
        ) : (
          onNext && (
             <Button
                variant="brandPrimary"
                size="sm"
                className="h-9 gap-2 shadow-sm font-bold"
                onClick={onNext}
                isLoading={nextLoading}
                disabled={nextDisabled}
                endIcon={nextIcon || <CheckCircle size={16} />}
             >
                {nextLabel || "Hoàn thành"}
             </Button>
          )
        )}
      </div>
    </div>
  );
};
