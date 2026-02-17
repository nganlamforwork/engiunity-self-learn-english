import { Button } from '@/components/ui/button';
import { PartStatus } from '@/types/speaking-simulation';
import { ArrowLeft, ArrowRight, Award, CheckCircle, MessageSquare, Mic, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';

interface PartNavigationHeaderProps {
  partNumber: number;
  sessionId: string;
  partStatus: PartStatus;
  part1Status: PartStatus;
  part2Status: PartStatus;
  part3Status: PartStatus;
  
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

const PART_METADATA = {
  1: { 
    title: 'Phần 1', 
    label: 'Giới thiệu & Phỏng vấn', 
    icon: MessageSquare,
    description: 'Trả lời các câu hỏi về bản thân và các chủ đề quen thuộc'
  },
  2: { 
    title: 'Phần 2', 
    label: 'Nói độc thoại (Cue Card)', 
    icon: Mic,
    description: 'Có 1 phút chuẩn bị và ghi chú. Sau đó nói từ 1-2 phút về chủ đề này.'
  },
  3: { 
    title: 'Phần 3', 
    label: 'Thảo luận hai chiều', 
    icon: Users,
    description: 'Thảo luận mở rộng về các ý tưởng và vấn đề trừu tượng'
  },
  4: {
    title: 'Kết quả',
    label: 'Tổng quan điểm',
    icon: Award,
    description: 'Xem lại hiệu suất của bạn trên tất cả các phần của bài kiểm tra.'
  }
};

export const PartNavigationHeader: React.FC<PartNavigationHeaderProps> = ({
  partNumber,
  sessionId,
  partStatus,
  part1Status,
  part2Status,
  part3Status,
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
  const metadata = PART_METADATA[partNumber as 1 | 2 | 3 | 4];
  const Icon = metadata.icon;

  const partStatuses = [part1Status, part2Status, part3Status];
  
  // Check if previous part is accessible (DONE or MARKED)
  const canGoToPrev = partNumber > 1 && 
    (partStatuses[partNumber - 2] === PartStatus.DONE || 
     partStatuses[partNumber - 2] === PartStatus.MARKED);
  
  // Check if next part is accessible (Current part is DONE/MARKED or Next part is already started/finished)
  const canGoToNext = partNumber < 3 && 
    (partStatuses[partNumber - 1] === PartStatus.DONE || 
     partStatuses[partNumber - 1] === PartStatus.MARKED ||
     partStatuses[partNumber] !== PartStatus.PENDING);

  const defaultOnPrev = () => {
    if (canGoToPrev) {
      router.push(`/learning/speaking/simulation/sessions/${sessionId}/part-${partNumber - 1}`);
    }
  };

  const defaultOnNext = () => {
    if (canGoToNext) {
      router.push(`/learning/speaking/simulation/sessions/${sessionId}/part-${partNumber + 1}`);
    }
  };

  return (
    <div className="flex items-center justify-between border-b pb-4 mb-6">
      <div className="flex items-center gap-4">
        {/* Left part: icon, title, description */}
        <div className="bg-primary/5 p-2.5 rounded-xl text-primary border border-primary/10">
          <Icon size={20} />
        </div>
        <div className="space-y-0.5">
          <h2 className="text-base font-bold tracking-tight">{metadata.title}: {metadata.label}</h2>
          <p className="text-xs text-muted-foreground font-medium">
            {metadata.description}
          </p>
        </div>
      </div>

      {/* Right part: prev, next buttons */}
      <div className="flex items-center gap-3">
        {partNumber > 1 && (
          <Button
            variant="outline"
            size="sm"
            className="font-bold"
            startIcon={<ArrowLeft />}
            onClick={onPrev || defaultOnPrev}
            disabled={prevDisabled || !canGoToPrev}
          >
            {prevLabel || PART_METADATA[(partNumber - 1) as 1 | 2].title}
          </Button>
        )}

        {rightActions}

        {partNumber < 4 && (
          partNumber < 3 ? (
            <Button
              variant="brandPrimary"
              size="sm"
              className="font-bold"
              onClick={onNext || defaultOnNext}
              isLoading={nextLoading}
              disabled={nextDisabled || !canGoToNext}
              endIcon={nextIcon || <ArrowRight />}
            >
              {nextLabel || PART_METADATA[(partNumber + 1) as 2 | 3].title}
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
          )
        )}
      </div>
    </div>
  );
};
