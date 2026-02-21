"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { WritingAttempt, WritingAttemptSummary } from "@/types/writing";
import { PanelLeftOpen, PenLine } from "lucide-react";
import { getStatusMeta, TaskAttemptItem } from "./TaskAttemptItem";

interface TaskAttemptHistorySidebarProps {
  taskId: string;
  attempts: (WritingAttempt | WritingAttemptSummary)[] | undefined;
  isLoading: boolean;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  onStartPractice: () => void;
  onViewDetail: (attemptId: string, status: string, practiceMode?: string) => void;
  gradingId?: string | null;
}

export function TaskAttemptHistorySidebar({
  taskId,
  attempts,
  isLoading,
  isPreviewOpen,
  onTogglePreview,
  onStartPractice,
  onViewDetail,
  gradingId
}: TaskAttemptHistorySidebarProps) {
  const sortedAttempts = attempts
    ? [...attempts].sort((a, b) => b.createdAt - a.createdAt)
    : [];

  return (
    <div
      className={cn(
        "flex flex-col w-full space-y-4",
        isPreviewOpen ? "sticky top-8" : "lg:max-w-4xl lg:mx-auto"
      )}
    >
      {/* Header */}
      <div className="h-10 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          {!isPreviewOpen && (
            <Button
              onClick={onTogglePreview}
              variant="ghost"
              size="sm"
            >
              <PanelLeftOpen size={16} /> Xem lại đề bài
            </Button>
          )}
          <h3 className="font-bold text-foreground truncate">Lịch sử làm bài</h3>
        </div>
        {attempts && attempts.length > 0 && (
          <Badge variant="secondary" rounded="full" className="font-bold px-2.5 h-6">
            {attempts.length}
          </Badge>
        )}
      </div>
      <Separator />

      {/* Content */}
      {isLoading ? (
        <div className="py-8">
          <LoadingBlock size="sm" title="Đang tải lịch sử..." align="center" variant="block" />
        </div>
      ) : sortedAttempts.length > 0 ? (
        <ScrollArea className="flex-1 overflow-y-auto">
          {/* Journey path container */}
          <div className="relative pl-8 md:pl-12 ml-4 md:ml-6 space-y-6 pb-8">
            {sortedAttempts.map((attempt, index) => {
              const nextAttempt = sortedAttempts[index + 1];
              return (
                <TaskAttemptItem
                  key={attempt.id}
                  attempt={attempt}
                  taskId={taskId}
                  index={sortedAttempts.length - index - 1}
                  isLast={index === sortedAttempts.length - 1}
                  lineColor={nextAttempt ? getStatusMeta(nextAttempt.status).line : undefined}
                  onAction={onViewDetail}
                  isLoading={gradingId === attempt.id}
                />
              );
            })}
          </div>
        </ScrollArea>
      ) : (
        <EmptyState
          icon={PenLine}
          title="Chưa có lượt làm bài"
          description="Bắt đầu lượt luyện tập hoặc thi thử đầu tiên cho đề tài này ngay bây giờ."
          actionLabel="Làm bài viết mới"
          onAction={onStartPractice}
          variant="card"
          className="p-6 border-dashed"
          iconClassName="bg-primary-subtle text-primary"
        />
      )}
    </div>
  );
}
