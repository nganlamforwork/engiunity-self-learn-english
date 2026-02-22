"use client";

import { getStatusMeta } from "@/components/pages/learning/writing/history/TaskAttemptItem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useAbandonWritingAttempt,
  useGradeWritingAttempt,
  useWritingAttempt,
} from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { formatFullDateTime } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { BookX, ChevronRight, ListTree, Sparkles } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";


// Sub-components
import { GenerateWritingExampleDialog } from "@/components/pages/learning/writing/history/GenerateWritingExampleDialog";
import { AttemptContentCard } from "@/components/pages/learning/writing/history/detail/AttemptContentCard";
import { AttemptDetailTOC } from "@/components/pages/learning/writing/history/detail/AttemptDetailTOC";
import { AttemptSummaryInfo } from "@/components/pages/learning/writing/history/detail/AttemptSummaryInfo";
import { AttemptTaskAccordion } from "@/components/pages/learning/writing/history/detail/AttemptTaskAccordion";
import { WritingExampleResponseList } from "@/components/pages/learning/writing/history/detail/WritingExampleResponseList";

export default function AttemptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;
  const attemptId = params.attemptId as string;

  const { data: task, isLoading: isTaskLoading } = useWritingTask(taskId);
  const { data: attempt, isLoading: isAttemptLoading } =
    useWritingAttempt(attemptId);
  const { mutateAsync: abandonAttempt, isPending: isAbandoning } =
    useAbandonWritingAttempt();
  const { mutate: gradeAttempt, isPending: isGrading } =
    useGradeWritingAttempt();

  const [showAbandonDialog, setShowAbandonDialog] = useState(false);
  const [showExampleDialog, setShowExampleDialog] = useState(false);
  const [isTocCollapsed, setIsTocCollapsed] = useState(false);

  const handleAction = (id: string, status: string, practiceMode?: string) => {
    if (status === "ABANDON") {
      setShowAbandonDialog(true);
      return;
    }

    if (status === "IN_PROGRESS" || status === "NOT_STARTED") {
      const mode = practiceMode === "MOCK_TEST" ? "MOCK" : "PRACTICE";
      window.open(
        `/learning/writing/practice/${taskId}?attemptId=${attemptId}&mode=${mode}`,
        "_blank"
      );
    } else if (status === "SUBMITTED") {
      gradeAttempt(id);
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
          onAction={() =>
            router.push(`/learning/writing/task/${taskId}/history`)
          }
          variant="default"
        />
      </div>
    );
  }

  const meta = getStatusMeta(attempt.status);
  const wordCount = attempt.content
    ? attempt.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="flex flex-col h-full bg-background space-y-6 pb-24">
      <PageHeader
        title={`Chi tiết lần nộp bài`}
        description={
          <div className="flex items-center gap-3">
            <span>{formatFullDateTime(attempt.createdAt)}</span>
            <Separator orientation="vertical" className="h-4" />
            <Badge
              variant={
                meta.primaryBtn === "outline" ? "secondary" : meta.primaryBtn
              }
              rounded="full"
              className={meta.labelClass}
            >
              {meta.label}
            </Badge>
          </div>
        }
        backHref={`/learning/writing/task/${taskId}/history`}
      >
        <div className="flex items-center gap-2">
          {attempt.status === "IN_PROGRESS" ||
          attempt.status === "NOT_STARTED" ? (
            <>
              <Button
                onClick={() =>
                  handleAction(attempt.id, attempt.status, attempt.practiceMode)
                }
                variant="info"
                size="sm"
                endIcon={<ChevronRight size={13} />}
              >
                Tiếp tục làm
              </Button>
              <Button
                onClick={() =>
                  handleAction(attempt.id, "ABANDON", attempt.practiceMode)
                }
                variant="destructive"
                mode="subtle"
                size="sm"
              >
                Bỏ cuộc
              </Button>
            </>
          ) : attempt.status === "SUBMITTED" ? (
            <Button
              onClick={() =>
                handleAction(attempt.id, attempt.status, attempt.practiceMode)
              }
              variant="success"
              size="sm"
              startIcon={<Sparkles size={16} />}
              isLoading={isGrading}
            >
              Chấm ngay
            </Button>
          ) : null}
          {attempt.status === "GRADED" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExampleDialog(true)}
              startIcon={<Sparkles size={16} className="text-primary fill-primary" />}
            >
              Tạo bài mẫu với AI
            </Button>
          )}
        </div>
      </PageHeader>

      <div className="flex flex-col lg:flex-row gap-4 w-full items-start relative">
        {/* Main Content Column */}
        <div 
          className={cn(
            "flex-1 space-y-6 w-full lg:max-w-[calc(100%-272px)] transition-all duration-300",
            isTocCollapsed && "lg:max-w-full"
          )}
        >
          <section id="general">
            <AttemptSummaryInfo attempt={attempt} />
          </section>
          
          <section id="prompt">
            <AttemptTaskAccordion task={task} />
          </section>

          <section id="feedback">
            <AttemptContentCard 
               attempt={attempt} 
               wordCount={wordCount} 
               isGrading={isGrading}
            />
          </section>

          {(attempt.exampleResponses?.length ?? 0) > 0 && (
            <section id="samples">
              <WritingExampleResponseList responses={attempt.exampleResponses} />
            </section>
          )}
        </div>

        {/* Sidebar TOC Column */}
        {!isTocCollapsed && (
          <aside className="hidden lg:block w-64 shrink-0 sticky top-24 self-start">
            <AttemptDetailTOC 
              hasSamples={(attempt.exampleResponses?.length ?? 0) > 0} 
              isCollapsed={isTocCollapsed}
              onToggleCollapse={() => setIsTocCollapsed(true)}
            />
          </aside>
        )}
      </div>

      <AnimatePresence>
        {isTocCollapsed && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed bottom-24 right-8 z-[40] hidden lg:block"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  onClick={() => setIsTocCollapsed(false)}
                  className="rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all bg-primary-subtle text-primary hover:bg-primary hover:text-primary-foreground border border-primary/20 h-12 w-12"
                >
                  <ListTree size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="font-semibold">
                Mở mục lục
              </TooltipContent>
            </Tooltip>
          </motion.div>
        )}
      </AnimatePresence>

      <GenerateWritingExampleDialog
        open={showExampleDialog}
        onOpenChange={setShowExampleDialog}
        task={task}
        latestGradedAttempt={attempt}
        forceMode="REFINE"
      />

      {/* Abandon Confirmation Dialog */}
      <Dialog
        open={showAbandonDialog}
        onOpenChange={isAbandoning ? undefined : setShowAbandonDialog}
      >
        <DialogContent variant="error">
          <DialogHeader className="flex flex-row items-center gap-2 border-0">
            <DialogTitle className="text-xl text-destructive">
              Xác nhận bỏ cuộc
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
            Bạn có chắc chắn muốn bỏ cuộc lượt làm bài này không? Nếu bỏ cuộc,
            bài làm hiện tại của bạn sẽ bị hủy bỏ và trạng thái được tính là{" "}
            <b>Bỏ cuộc</b>. Bạn không thể quay lại làm tiếp bài này một cách
            liền mạch!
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
