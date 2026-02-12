"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  VocabSessionResponse, 
  SessionPhase, 
  SESSION_PHASE_METADATA 
} from '@/types/vocab';
import { Stepper, StepStatus } from '@/components/ui/stepper';

interface SessionStepperProps {
  session: VocabSessionResponse;
  currentViewingPhase: SessionPhase;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const SessionStepper: React.FC<SessionStepperProps> = ({
  session,
  currentViewingPhase,
  size = "sm",
  className
}) => {
  const router = useRouter();
  const phases = Object.values(SessionPhase);
  const currentIndex = phases.indexOf(currentViewingPhase);

  const stepStatuses = phases.map((phase, index) => {
    const phaseKey = phase.toLowerCase() as 'discovery' | 'contextualization' | 'production';
    const status = session.journey.phaseStates?.[phaseKey]?.status;
    
    if (status === 'COMPLETED') return 'completed';
    
    // If it's the current phase according to the journey
    if (session.journey.currentPhase === phase) return 'active';
    
    // Fallback: If we are in a later phase, the previous ones must be completed
    const currentPhaseIndex = phases.indexOf(session.journey.currentPhase);
    if (index < currentPhaseIndex) return 'completed';
    
    return 'future';
  }) as StepStatus[];

  const steps = phases.map(phase => ({
    id: phase,
    ...SESSION_PHASE_METADATA[phase]
  }));

  const handleStepClick = (index: number) => {
    const targetPhase = phases[index];
    // Rule: can only click if it's the current phase or a completed/previous one
    const isAccessible = index <= phases.indexOf(session.journey.currentPhase);
    if (isAccessible) {
      router.push(`/learning/vocabulary/cam-method/sessions/${session.id}/${targetPhase.toLowerCase()}`);
    }
  };

  return (
    <Stepper
      size={size}
      showDescription={false}
      steps={steps}
      currentStepIndex={currentIndex}
      stepStatuses={stepStatuses}
      onStepClick={handleStepClick}
      className={className}
    />
  );
};
