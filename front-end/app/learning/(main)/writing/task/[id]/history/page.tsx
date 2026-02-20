"use client";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useAbandonWritingAttempt, useActiveWritingAttempt, useAttemptsByTask } from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { cn } from "@/lib/utils";
import { BookX, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";


// Components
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
  
  const { data: task, isLoading: isTaskLoading } = useWritingTask(taskId);
  const { data: attempts, isLoading: isAttemptsLoading } = useAttemptsByTask(taskId);

  const [showPracticeMode, setShowPracticeMode] = useState(false);
  const [showResumeAlert, setShowResumeAlert] = useState(false);

  const { mutate: abandonAttempt } = useAbandonWritingAttempt();

  const { data: activeTaskAttempt } = useActiveWritingAttempt(taskId);
  const activeAttemptId = attempts?.find(a => a.status === "IN_PROGRESS" || a.status === "NOT_STARTED")?.id;

  const handleStartPractice = () => {
    if (activeAttemptId || activeTaskAttempt) {
      setShowResumeAlert(true);
    } else {
      setShowPracticeMode(true);
    }
  };

  const handleAction = (attemptId: string, status: string, practiceMode?: string) => {
    if (status === "ABANDON") {
      abandonAttempt(attemptId);
      return;
    }
    
    if (status === "IN_PROGRESS" || status === "NOT_STARTED") {
      const mode = practiceMode === "MOCK_TEST" ? "MOCK" : "PRACTICE";
      window.open(`/learning/writing/practice/${taskId}?attemptId=${attemptId}&mode=${mode}`, "_blank");
    } else {
      window.open(`/learning/writing/result/${attemptId}`, "_blank");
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
        <Button onClick={handleStartPractice} startIcon={<Plus size={16} />}>
          Làm bài viết mới
        </Button>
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
          attempts={attempts}
          isLoading={isAttemptsLoading}
          isPreviewOpen={isPreviewOpen}
          onTogglePreview={() => setIsPreviewOpen(true)}
          onStartPractice={handleStartPractice}
          onViewDetail={handleAction}
        />
      </div>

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
    </div>
  );
}
