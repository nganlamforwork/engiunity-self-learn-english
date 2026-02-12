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
    <div className="flex items-center justify-between border-b pb-4 mb-8">
      <div className="flex items-center gap-4">
        <div className="bg-primary/5 p-2.5 rounded-xl text-primary border border-primary/10">
          <Icon size={20} />
        </div>
        <div className="space-y-0.5">
          <h2 className="text-base font-bold tracking-tight">{metadata.title} ({metadata.label})</h2>
          <p className="text-xs text-muted-foreground font-medium">{metadata.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {currentIndex > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="font-bold"
            startIcon={<ArrowLeft />}
            onClick={onPrev || defaultOnPrev}
            disabled={prevDisabled}
          >
            {prevLabel || SESSION_PHASE_METADATA[phases[currentIndex - 1]].title}
          </Button>
        )}

        {rightActions}

        {currentIndex < phases.length - 1 ? (
          <Button
            variant="brandPrimary"
            size="sm"
            className="font-bold"
            onClick={onNext || defaultOnNext}
            isLoading={nextLoading}
            disabled={nextDisabled}
            endIcon={nextIcon || <ArrowRight />}
          >
            {nextLabel || `Tiếp theo: ${SESSION_PHASE_METADATA[phases[currentIndex + 1]].title}`}
          </Button>
        ) : (
          onNext && (
             <Button
                variant="brandPrimary"
                size="sm"
                className="font-bold"
                onClick={onNext}
                isLoading={nextLoading}
                disabled={nextDisabled}
                endIcon={nextIcon || <CheckCircle />}
             >
                {nextLabel || "Hoàn thành"}
             </Button>
          )
        )}
      </div>
    </div>
  );
};
