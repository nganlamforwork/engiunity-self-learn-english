'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft, SkipForward } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PartSkippedViewProps {
  sessionId: string;
  partNumber: number;
}

export function PartSkippedView({ sessionId, partNumber }: PartSkippedViewProps) {
  const router = useRouter();

  const handleGoBack = () => {
    router.push(`/learning/speaking/simulation/sessions/${sessionId}`);
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="max-w-md w-full p-8 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <SkipForward className="h-8 w-8 text-muted-foreground" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Phần {partNumber} đã được bỏ qua</h2>
          <p className="text-muted-foreground text-sm">
            Phần luyện tập này không được bao gồm trong cài đặt của bạn. 
            Bạn có thể quay lại trang tổng quan để xem các phần còn lại.
          </p>
        </div>

        <Button onClick={handleGoBack} size="md" startIcon={<ArrowLeft />}>
          Quay lại tổng quan
        </Button>
      </div>
    </div>
  );
}
