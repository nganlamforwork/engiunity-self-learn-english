'use client';

import { Stepper, StepStatus } from '@/components/ui/stepper';
import { PartStatus } from '@/types/speaking-simulation';
import { useRouter } from 'next/navigation';

interface PartProgressStepperProps {
  sessionId: string;
  currentPart: number;
  part1Status: PartStatus;
  part2Status: PartStatus;
  part3Status: PartStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PART_METADATA = {
  1: { title: 'Part 1', label: 'Introduction' },
  2: { title: 'Part 2', label: 'Long Turn' },
  3: { title: 'Part 3', label: 'Discussion' },
  4: { title: 'Result', label: 'Summary' },
};

export function PartProgressStepper({
  sessionId,
  currentPart,
  part1Status,
  part2Status,
  part3Status,
  size = 'sm',
  className,
}: PartProgressStepperProps) {
  const router = useRouter();
  const partStatuses = [part1Status, part2Status, part3Status];

  const getStepStatus = (partNum: number, status: PartStatus): StepStatus => {
    if (status === PartStatus.MARKED) return 'completed';
    if (status === PartStatus.DONE || status === PartStatus.DOING) return 'active';
    return 'future';
  };

  const stepStatuses = partStatuses.map((status, index) =>
    getStepStatus(index + 1, status)
  ) as StepStatus[];

  // Add status for the Result step (step 4)
  // It is active if currentPart is 4.
  // It is completed (accessible/done) if Part 3 is DONE/MARKED.
  if (currentPart === 4) {
    stepStatuses.push('active');
  } else if (partStatuses[2] === PartStatus.MARKED || partStatuses[2] === PartStatus.DONE) {
     stepStatuses.push('completed'); 
  } else {
    stepStatuses.push('future');
  }

  const steps = [1, 2, 3, 4]
    .filter((partNum) => partNum === 4 || partStatuses[partNum - 1] !== PartStatus.BYPASSED)
    .map((partNum) => ({
      id: partNum,
      ...PART_METADATA[partNum as 1 | 2 | 3 | 4],
    }));

  const currentIndex = steps.findIndex((step) => step.id === currentPart);

  const handleStepClick = (index: number) => {
    const targetPart = steps[index].id;
    const targetStatus = partStatuses[targetPart - 1];

    // Allow clicking Result step if Part 3 is done/marked
    if (targetPart === 4) {
        if (partStatuses[2] === PartStatus.DONE || partStatuses[2] === PartStatus.MARKED) {
            router.push(`/learning/speaking/simulation/sessions/${sessionId}/result`);
        }
        return;
    }

    // Can click if it's DONE or MARKED (but not the current part)
    const isAccessible =
      targetPart !== currentPart &&
      (targetStatus === PartStatus.DONE || targetStatus === PartStatus.MARKED);

    if (isAccessible) {
      router.push(`/learning/speaking/simulation/sessions/${sessionId}/part-${targetPart}`);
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
}
