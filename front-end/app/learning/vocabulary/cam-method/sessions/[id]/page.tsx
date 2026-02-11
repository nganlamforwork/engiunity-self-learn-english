"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionDetail } from '@/hooks/features/use-vocab-sessions';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Lock, Unlock, ArrowLeft, Play, LayoutList } from 'lucide-react';
import { SessionStatus, SessionPhase } from '@/types/vocab';
import { format } from 'date-fns';

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: session, isLoading, error } = useSessionDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-20 bg-secondary/20 rounded-xl w-full" />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="h-64 bg-secondary/20 rounded-xl w-full" />
            <div className="h-96 bg-secondary/20 rounded-xl w-full" />
          </div>
          <div className="space-y-6">
            <div className="h-40 bg-secondary/20 rounded-xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <h2 className="text-2xl font-bold">Không tìm thấy phiên học</h2>
        <p className="text-muted-foreground">Phiên học này không tồn tại hoặc đã bị xóa.</p>
        <Button onClick={() => router.push('/learning/vocabulary/cam-method')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const { config, journey, content } = session;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <PageHeader
        title={config.topic}
        description={config.subTopic || "Chi tiết phiên học từ vựng"}
        backHref="/learning/vocabulary/cam-method"
      >
        <div className="flex gap-3">
             <Button variant="outline" onClick={() => router.push('/learning/vocabulary/cam-method')}>
                <LayoutList className="mr-2 h-4 w-4" />
                Danh sách
            </Button>
            <Button className="font-bold" asChild>
                <Link href={`/learning/vocabulary/cam-method/sessions/${id}/learn`}>
                    <Play className="mr-2 h-4 w-4" fill="currentColor" />
                    {journey.overallStatus === SessionStatus.NEW ? 'Bắt đầu học' : 'Tiếp tục học'}
                </Link>
            </Button>
        </div>
      </PageHeader>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content: Word List */}
        <div className="md:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Danh sách từ vựng ({content.words.length} từ)</span>
                        {content.isWordsLocked ? (
                            <Badge variant="secondary" className="gap-1">
                                <Lock size={12} /> Bị khóa
                            </Badge>
                        ) : (
                             <Badge variant="outline" className="gap-1 bg-green-500/10 text-green-600 border-green-200">
                                <Unlock size={12} /> Đã mở
                            </Badge>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {content.isWordsLocked ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 bg-secondary/5 rounded-lg border border-dashed border-border">
                            <Lock className="h-12 w-12 text-muted-foreground/50" />
                            <div>
                                <h3 className="font-semibold text-lg">Danh sách đang bị ẩn</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Để tăng hiệu quả ghi nhớ, danh sách từ vựng sẽ được ẩn trong giai đoạn Khám phá. Hãy bắt đầu học để khám phá chúng!
                                </p>
                            </div>
                            <Button>Bắt đầu học ngay</Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {content.words.map((word, idx) => (
                                <div key={idx} className="p-4 rounded-lg border border-border bg-card hover:bg-accent/5 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-lg text-primary">{word.word}</h4>
                                        <span className="text-xs text-muted-foreground italic">{word.pos}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-1">{word.transliteration}</p>
                                    <div className="space-y-1 mt-2 pt-2 border-t border-border/50">
                                        <p className="text-sm"><span className="font-medium">Def:</span> {word.definition.en}</p>
                                        <p className="text-sm text-muted-foreground italic">{word.definition.vi}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        {/* Sidebar: Info */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Thông tin chung</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1">
                            <span className="text-muted-foreground block text-xs uppercase font-semibold">Trình độ</span>
                            <Badge variant="outline">{config.level}</Badge>
                        </div>
                        <div className="space-y-1">
                            <span className="text-muted-foreground block text-xs uppercase font-semibold">Ngày tạo</span>
                            <span className="font-medium">{format(new Date(session.createdAt), 'dd/MM/yyyy')}</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-muted-foreground block text-xs uppercase font-semibold">Trạng thái</span>
                             <Badge variant={journey.overallStatus === SessionStatus.COMPLETED ? 'default' : 'secondary'}>
                                {journey.overallStatus}
                            </Badge>
                        </div>
                         <div className="space-y-1">
                            <span className="text-muted-foreground block text-xs uppercase font-semibold">Giai đoạn</span>
                             <Badge variant="outline" className="border-primary/50 text-primary">
                                {journey.currentPhase}
                            </Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <CardTitle className="text-base text-primary">Tiến độ học tập</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* Simple Step Progress */}
                        <div className="relative border-l-2 border-muted pl-4 ml-2 space-y-6">
                            {Object.values(SessionPhase).map((phase, index) => {
                                const isActive = journey.currentPhase === phase;
                                const isPast = Object.values(SessionPhase).indexOf(journey.currentPhase) > index;
                                
                                return (
                                    <div key={phase} className="relative">
                                        <div className={`absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 ${
                                            isActive || isPast ? 'bg-primary border-primary' : 'bg-background border-muted'
                                        }`} />
                                        <h4 className={`text-sm font-medium ${isActive ? 'text-primary' : isPast ? 'text-foreground' : 'text-muted-foreground'}`}>
                                            {phase}
                                        </h4>
                                        {isActive && (
                                            <p className="text-xs text-muted-foreground mt-1">Đang thực hiện</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
