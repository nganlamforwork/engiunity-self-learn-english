"use client";

import { getStatusMeta } from "@/components/pages/learning/writing/history/TaskAttemptItem";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { Separator } from "@/components/ui/separator";
import { useAbandonWritingAttempt, useWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { formatFullDateTime } from "@/lib/date-utils";
import {
    AlertCircle,
    BookOpen,
    BookX,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function AttemptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;
  const attemptId = params.attemptId as string;

  const { data: task, isLoading: isTaskLoading } = useWritingTask(taskId);
  const { data: attempt, isLoading: isAttemptLoading } = useWritingAttempt(attemptId);
  const { mutateAsync: abandonAttempt, isPending: isAbandoning } = useAbandonWritingAttempt();

  const [showAbandonDialog, setShowAbandonDialog] = useState(false);

  const handleAction = (id: string, status: string, practiceMode?: string) => {
    if (status === "ABANDON") {
      setShowAbandonDialog(true);
      return;
    }

    if (status === "IN_PROGRESS" || status === "NOT_STARTED") {
      const mode = practiceMode === "MOCK_TEST" ? "MOCK" : "PRACTICE";
      window.open(`/learning/writing/practice/${taskId}?attemptId=${attemptId}&mode=${mode}`, "_blank");
    } else if (status === "SUBMITTED") {
      // Placeholder for grading logic
      console.log("Grading attempt:", id);
    }
  };

  const handleConfirmAbandon = async () => {
    try {
      await abandonAttempt(attemptId);
      setShowAbandonDialog(false);
    } catch (error) {
      // Error handled by toast in hook
    }
  };

  if (isTaskLoading || isAttemptLoading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <LoadingBlock title="Đang tải chi tiết bài làm..." size="lg" />
      </div>
    );
  }

  if (!task || !attempt) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <EmptyState 
          icon={BookX}
          title="Không tìm thấy dữ liệu"
          description="Dữ liệu bài tập hoặc bài làm không tồn tại hoặc đã bị xóa."
          actionLabel="Quay lại lịch sử"
          onAction={() => router.push(`/learning/writing/task/${taskId}/history`)}
          variant="default"
        />
      </div>
    );
  }

  const meta = getStatusMeta(attempt.status);
  const wordCount = attempt.content ? attempt.content.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="flex flex-col h-full bg-background space-y-6">
      <PageHeader 
        title={`Chi tiết lần nộp bài`} 
        description={
          <div className="flex items-center gap-3">
            <span>{formatFullDateTime(attempt.createdAt)}</span>
            <Separator orientation="vertical" className="h-4" />
            <Badge variant={meta.primaryBtn === "outline" ? "secondary" : meta.primaryBtn} rounded="full" className={meta.labelClass}>
              {meta.label}
            </Badge>
          </div>
        }
        backHref={`/learning/writing/task/${taskId}/history`}
      >
        <div className="flex items-center gap-2">
          {attempt.status === "IN_PROGRESS" || attempt.status === "NOT_STARTED" ? (
            <>
              <Button
                onClick={() => handleAction(attempt.id, attempt.status, attempt.practiceMode)}
                variant={meta.primaryBtn}
                size="sm"
                endIcon={<ChevronRight size={13} />}
              >
                Tiếp tục làm
              </Button>
              <Button
                onClick={() => handleAction(attempt.id, "ABANDON", attempt.practiceMode)}
                variant="destructive"
                mode="subtle"
                size="sm"
              >
                Bỏ cuộc
              </Button>
            </>
          ) : attempt.status === "SUBMITTED" ? (
            <Button
              onClick={() => handleAction(attempt.id, attempt.status, attempt.practiceMode)}
              variant={meta.primaryBtn}
              size="sm"
            >
              Chấm ngay
            </Button>
          ) : null}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 items-start">
        <div className="space-y-8">
          {/* Đề bài Accordion */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="task-details" className="border-primary/20 bg-primary-subtle/30 shadow-none">
              <AccordionTrigger className="px-6 hover:bg-primary-subtle/50 transition-colors">
                <div className="flex items-center gap-3 text-primary">
                  <BookOpen size={20} />
                  <span className="text-lg font-bold">Xem đề bài chi tiết</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-2">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 items-center">
                    <Badge variant="secondary" rounded="full" className="px-3">
                      {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                    </Badge>
                    {task.difficulty != null && (
                      <DifficultyBadge difficulty={task.difficulty} size="sm" />
                    )}
                    <Badge variant="secondary" rounded="full" className="gap-1.5 px-3">
                      <span className="text-xs font-bold">{getSubtypeLabel(task.taskSubtype || "")}</span>
                    </Badge>
                  </div>
                  <h2 className="text-xl font-bold">{task.name || task.topic}</h2>
                  {task.illustrationImageUrl && (
                    <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-white border border-border/50">
                      <Image
                        src={task.illustrationImageUrl}
                        alt={task.topic}
                        fill
                        className="object-contain p-4"
                      />
                    </div>
                  )}
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div
                      dangerouslySetInnerHTML={{ __html: task.body }}
                      className="text-base leading-relaxed whitespace-pre-wrap font-medium text-foreground/90"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Bài làm */}
          <Card className="border-border/50 shadow-sm overflow-hidden">
            <CardHeader className="bg-secondary/30 border-b border-border/50 py-4 px-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <FileText size={20} className="text-primary" />
                  Nội dung bài làm
                </CardTitle>
                <Badge variant="secondary" className="font-mono text-xs">
                  {wordCount} từ
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {attempt.content ? (
                <div className="text-foreground leading-loose whitespace-pre-wrap font-medium text-lg min-h-[200px]">
                  {attempt.content}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground italic space-y-2">
                  <AlertCircle size={32} strokeWidth={1.5} />
                  <p>
                    {attempt.status === "ABANDONED" 
                      ? "Bài làm này đã bị bỏ cuộc và không có nội dung." 
                      : (attempt.status === "NOT_STARTED" || attempt.status === "IN_PROGRESS")
                        ? "Bạn chưa hoàn thành bài viết này."
                        : "Không có nội dung cho bài làm này."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Placeholder cho kết quả chấm bài */}
          {attempt.status === "GRADED" && (
            <Card className="border-success/30 bg-success-subtle/20 shadow-none border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-12 space-y-4 text-center">
                <div className="h-16 w-16 rounded-full bg-success-subtle flex items-center justify-center text-success">
                  <CheckCircle2 size={32} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-success">Kết quả chấm bài</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Chức năng chấm bài AI tự động đang được phát triển. Bạn sẽ sớm có thể xem điểm band score và feedback chi tiết tại đây.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-border/40 shadow-sm">
            <CardHeader className="py-4 px-6 border-b border-border/40">
              <CardTitle className="text-base font-bold">Thông tin lượt làm</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Calendar size={14} /> Khởi tạo
                </span>
                <span className="font-semibold text-foreground">
                  {formatFullDateTime(attempt.createdAt)}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Clock size={14} /> Bắt đầu
                </span>
                <span className="font-semibold text-foreground">
                  {attempt.startedAt ? formatFullDateTime(attempt.startedAt) : "—"}
                </span>
              </div>

              {attempt.submittedAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-success" /> Hoàn thành
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatFullDateTime(attempt.submittedAt)}
                  </span>
                </div>
              )}

              {attempt.abandonedAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <BookX size={14} className="text-destructive" /> Bỏ cuộc
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatFullDateTime(attempt.abandonedAt)}
                  </span>
                </div>
              )}

              <Separator />

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Thời gian làm bài</span>
                <span className="font-bold text-lg text-primary">
                  {attempt.timeSpentSeconds 
                    ? `${Math.floor(attempt.timeSpentSeconds / 60)}p ${attempt.timeSpentSeconds % 60}s` 
                    : "—"}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Chế độ</span>
                <Badge variant="outline" className="font-bold border-primary/20 text-primary">
                  {attempt.practiceMode === "MOCK_TEST" ? "Thi thử" : "Luyện tập"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Abandon Confirmation Dialog */}
      <Dialog open={showAbandonDialog} onOpenChange={isAbandoning ? undefined : setShowAbandonDialog}>
        <DialogContent variant="error">
          <DialogHeader className="flex flex-row items-center gap-2 border-0">
            <DialogTitle className="text-xl text-destructive">
              Xác nhận bỏ cuộc
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
            Bạn có chắc chắn muốn bỏ cuộc lượt làm bài này không? Nếu bỏ cuộc, bài làm hiện tại của bạn sẽ bị hủy bỏ và trạng thái được tính là <b>Bỏ cuộc</b>. Bạn không thể quay lại làm tiếp bài này một cách liền mạch!
          </DialogBody>

          <DialogFooter className="sm:justify-stretch border-0 flex flex-col gap-2 sm:flex-row">
            <Button 
               variant="ghost" 
               className="flex-1 text-destructive"
               onClick={handleConfirmAbandon}
               isLoading={isAbandoning}
             >
               Bỏ cuộc
            </Button>
            <Button 
               variant="outline" 
               className="flex-1"
               onClick={() => setShowAbandonDialog(false)}
               disabled={isAbandoning}
             >
               Tiếp tục làm bài
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
