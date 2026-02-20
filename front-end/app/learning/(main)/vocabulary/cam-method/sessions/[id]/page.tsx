"use client";

import { JourneyPath } from '@/components/pages/learning/vocabulary/cam-method/session-detail/JourneyPath';
import { SessionStats } from '@/components/pages/learning/vocabulary/cam-method/session-detail/SessionStats';
import { VocabPreview } from '@/components/pages/learning/vocabulary/cam-method/session-detail/VocabPreview';
import { Button } from '@/components/ui/button';
import { LoadingBlock } from '@/components/ui/loading-block';
import { PageHeader } from '@/components/ui/page-header';
import { useSessionDetail, useSyncToWordbook } from '@/hooks/features/use-vocab-sessions';
import { formatFullDateTime, formatFullTime } from '@/lib/date-utils';
import { cn } from '@/lib/utils';
import { SessionStatus } from '@/types/vocab';
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useSessionDetail(id);
  const { mutate: syncToWordbook, isPending: isSyncing } = useSyncToWordbook();

  if (isLoading) {
    return <LoadingBlock title="Đang tải chi tiết phiên học..." description="Vui lòng chờ trong giây lát" size="lg" />;
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <h2 className="text-2xl font-bold">Không tìm thấy phiên học</h2>
        <p className="text-muted-foreground">Phiên học này không tồn tại hoặc đã bị xóa.</p>
        <Link href="/learning/vocabulary/cam-method">
          <Button variant="outline" className="font-bold" startIcon={<ArrowLeft />}>
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  const { config, journey, content } = session;

  return (
    <div className="mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <PageHeader
        title={config.topic}
        description={config.subTopic || "Chi tiết phiên học từ vựng"}
        backHref="/learning/vocabulary/cam-method"
      >
        <div className="flex gap-3">
          {content.isWordsLocked && (
            <Button 
              size="md" 
              variant="brandPrimary"
              mode="subtle"
              onClick={() => syncToWordbook(id)}
              disabled={isSyncing}
              startIcon={<RefreshCw size={18} className={cn(isSyncing && "animate-spin")} />}
            >
              <div className="flex flex-col items-start leading-none gap-1">
                <span className="font-bold text-sm">
                  {session.syncStatus?.syncedToWordbook ? "Sync lại Wordbook" : "Sync Wordbook"}
                </span>
                {session.syncStatus?.syncedToWordbook && session.syncStatus.syncedAt && (
                  <span className="text-xs font-normal opacity-70">
                    Đã sync: {formatFullDateTime(new Date(session.syncStatus.syncedAt))}
                  </span>
                )}
              </div>
            </Button> 
          )}
          {journey.overallStatus !== SessionStatus.COMPLETED && (
            <Link href={`/learning/vocabulary/cam-method/sessions/${id}/learn`}>
              <Button size="md" className="font-bold" 
              endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" />}>
                {journey.overallStatus === SessionStatus.NEW ? 'Bắt đầu học ngay' : 'Tiếp tục học'}
              </Button>
            </Link>
          )}

        </div>
      </PageHeader>

      <SessionStats session={session} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <VocabPreview words={content.words} />
        </div>

        <div className="lg:col-span-5">
          <JourneyPath journey={journey} sessionId={id} />
        </div>
      </div>
    </div>
  );
}
