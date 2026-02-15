"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingBlock } from '@/components/ui/loading-block';
import { PageHeader } from '@/components/ui/page-header';
import { useSimulationSession } from '@/hooks/features/use-speaking-ai';
import { Mic } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

export default function SpeakingSimulationPartPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const partParam = params.part as string; // 'part1', 'part2', or 'part3'
  const partNumber = parseInt(partParam.replace('part', '')) || 1;

  const { data: session, isLoading, error } = useSimulationSession(id);

  if (isLoading) {
    return <LoadingBlock variant="overlay" title="Đang tải dữ liệu luyện tập..." />;
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h2 className="text-xl font-bold text-destructive">Không thể tải dữ liệu</h2>
        <Button onClick={() => router.back()}>Quay lại</Button>
      </div>
    );
  }

  const getPartTitle = () => {
    switch (partNumber) {
      case 1: return "Part 1: Introduction & Interview";
      case 2: return "Part 2: Individual Long Turn";
      case 3: return "Part 3: Two-way Discussion";
      default: return `Part ${partNumber}`;
    }
  };

  const getTopicDescription = () => {
    if (partNumber === 1) return session.part1Topic || "General Topic";
    return session.part2And3Topic || "Main Topic";
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-20">
      <PageHeader
        title={getPartTitle()}
        description={getTopicDescription()}
        backHref={`/learning/speaking/simulation/sessions/${id}`}
      />

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Mic className="text-primary" size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold">Sẵn sàng luyện tập?</h3>
            <p className="text-muted-foreground">
              Bạn đang chuẩn bị bắt đầu <strong>{getPartTitle()}</strong>. 
              Hãy đảm bảo microphone hoạt động tốt và ở trong môi trường yên tĩnh.
            </p>
          </div>
          <div className="flex justify-center gap-4">
            <Button size="lg" className="rounded-full px-8 font-bold">
              Bắt đầu ngay
            </Button>
            <Button variant="outline" size="lg" className="rounded-full px-8 font-bold" onClick={() => router.back()}>
              Quay lại
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center">
        <Badge variant="outline" className="text-xs text-muted-foreground uppercase tracking-widest px-4 py-1">
          Coming Soon: Full AI Simulation Experience
        </Badge>
      </div>
    </div>
  );
}
