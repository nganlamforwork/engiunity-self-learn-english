"use client";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useAbandonWritingAttempt, useActiveWritingAttempt, useAttemptsByTask, useGradeWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { useWritingTask, useWritingTaskSamples } from "@/hooks/features/use-writing-tasks";
import { cn } from "@/lib/utils";
import { BookX, Plus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

// Components
import { WritingExampleResponseList } from "@/components/pages/learning/writing/history/detail/WritingExampleResponseList";
import { GenerateWritingExampleDialog } from "@/components/pages/learning/writing/history/GenerateWritingExampleDialog";
import { TaskAttemptHistorySidebar } from "@/components/pages/learning/writing/history/TaskAttemptHistorySidebar";
import { TaskPreview } from "@/components/pages/learning/writing/history/TaskPreview";
import { PracticeModeDialog } from "@/components/pages/learning/writing/mock-test/PracticeModeDialog";
import { ResumeAttemptAlertDialog } from "@/components/pages/learning/writing/mock-test/ResumeAttemptAlertDialog";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";

export default function TaskAttemptHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const taskId = resolvedParams.id;
  
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [showExampleDialog, setShowExampleDialog] = useState(false);
  
  const { data: task, isLoading: isTaskLoading } = useWritingTask(taskId);
  const { 
    data: attemptsData, 
    isLoading: isAttemptsLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage 
  } = useAttemptsByTask(taskId);
  const { data: samples, isLoading: isSamplesLoading } = useWritingTaskSamples(taskId);

  const attempts = attemptsData?.pages.flatMap(page => page.content) ?? [];
  const totalAttempts = attemptsData?.pages[0]?.totalElements ?? 0;

  const [showPracticeMode, setShowPracticeMode] = useState(false);
  const [showResumeAlert, setShowResumeAlert] = useState(false);
  const [showAbandonDialog, setShowAbandonDialog] = useState(false);
  const [attemptToAbandon, setAttemptToAbandon] = useState<string | null>(null);

  const { mutateAsync: abandonAttempt, isPending: isAbandoning } = useAbandonWritingAttempt();
  const { mutate: gradeAttempt, variables: gradingId, isPending: isGrading } = useGradeWritingAttempt();

  const { data: activeTaskAttempt } = useActiveWritingAttempt(taskId);
  const activeAttemptId = attempts.find(a => a.status === "IN_PROGRESS" || a.status === "NOT_STARTED")?.id;

  const handleStartPractice = () => {
    if (activeAttemptId || activeTaskAttempt) {
      setShowResumeAlert(true);
    } else {
      setShowPracticeMode(true);
    }
  };

  const handleAction = (attemptId: string, status: string, practiceMode?: string) => {
    if (status === "ABANDON") {
      setAttemptToAbandon(attemptId);
      setShowAbandonDialog(true);
      return;
    }

    if (status === "IN_PROGRESS" || status === "NOT_STARTED") {
      const mode = practiceMode === "MOCK_TEST" ? "MOCK" : "PRACTICE";
      window.open(`/learning/writing/practice/${taskId}?attemptId=${attemptId}&mode=${mode}`, "_blank");
    } else if (status === "SUBMITTED") {
      gradeAttempt(attemptId);
    } else if (status === "VIEW_CONTENT" || status === "GRADED" || status === "ABANDONED") {
      router.push(`/learning/writing/task/${taskId}/history/${attemptId}`);
    }
  };

  const handleConfirmAbandon = async () => {
    if (attemptToAbandon) {
      try {
        await abandonAttempt(attemptToAbandon);
        setShowAbandonDialog(false);
        setAttemptToAbandon(null);
      } catch (error) {
        // Error handled in hook's toast
      }
    }
  };

  if (isTaskLoading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <LoadingBlock title="Đang tải dữ liệu bài viết..." size="lg" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <EmptyState 
          icon={BookX}
          title="Không tìm thấy đề bài"
          description="Đề bài này có thể đã bị xóa hoặc không tồn tại. Vui lòng kiểm tra lại."
          actionLabel="Quay lại danh sách"
          onAction={() => router.push("/learning/writing/test")}
          variant="default"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background space-y-6">
      <PageHeader 
        title="Chi tiết & Lịch sử làm bài" 
        description="Xem lại các lần làm bài trước đây hoặc bắt đầu một lượt luyện tập mới"
        backHref="/learning/writing/test"
      >
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            onClick={() => setShowExampleDialog(true)}
            startIcon={<Sparkles size={16} className="text-primary" />}
          >
            Tạo bài mẫu AI
          </Button>
          <Button onClick={handleStartPractice} startIcon={<Plus size={16} />}>
            Làm bài viết mới
          </Button>
        </div>
      </PageHeader>
      
      <div className={cn(
          "grid grid-cols-1 gap-10 w-full items-start transition-[grid-template-columns] duration-300 ease-in-out",
          isPreviewOpen ? "lg:grid-cols-[5fr_7fr] xl:grid-cols-[5.5fr_7fr]" : "lg:grid-cols-1"
        )}
      >
        {isPreviewOpen && (
          <TaskPreview 
            task={task} 
            onClose={() => setIsPreviewOpen(false)} 
          />
        )}

        <TaskAttemptHistorySidebar 
          taskId={taskId}
          attempts={attempts}
          totalAttempts={totalAttempts}
          isLoading={isAttemptsLoading}
          hasNextPage={hasNextPage}
          fetchNextPage={fetchNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isPreviewOpen={isPreviewOpen}
          onTogglePreview={() => setIsPreviewOpen(true)}
          onStartPractice={handleStartPractice}
          onViewDetail={handleAction}
          gradingId={gradingId}
        />
      </div>

      <WritingExampleResponseList responses={samples} />

      <PracticeModeDialog
        taskId={taskId}
        open={showPracticeMode}
        onOpenChange={setShowPracticeMode}
        onShowPreview={() => {
          setShowPracticeMode(false);
          // Preview is already on the left side
        }}
      />

      <ResumeAttemptAlertDialog
        taskId={taskId}
        inProgressAttemptId={activeAttemptId || activeTaskAttempt?.id || ""}
        open={showResumeAlert}
        onOpenChange={setShowResumeAlert}
        onStartNew={() => setShowPracticeMode(true)}
      />

      <GenerateWritingExampleDialog
        open={showExampleDialog}
        onOpenChange={setShowExampleDialog}
        task={task}
        forceMode="CREATE"
      />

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
