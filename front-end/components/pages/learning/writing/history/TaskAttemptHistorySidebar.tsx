"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { WritingAttempt, WritingAttemptSummary } from "@/types/writing";
import { History, Loader2, PanelLeftOpen, PenLine } from "lucide-react";
import { getStatusMeta, TaskAttemptItem } from "./TaskAttemptItem";

interface TaskAttemptHistorySidebarProps {
  taskId: string;
  attempts: (WritingAttempt | WritingAttemptSummary)[] | undefined;
  totalAttempts?: number;
  isLoading: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  onStartPractice: () => void;
  onViewDetail: (attemptId: string, status: string, practiceMode?: string) => void;
  gradingId?: string | null;
}

export function TaskAttemptHistorySidebar({
  taskId,
  attempts,
  totalAttempts = 0,
  isLoading,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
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

        <div className="flex items-center gap-2 text-primary">
          <History size={18} />
          <h3 className="text-xl font-bold">Lịch sử làm bài</h3>
        </div>
        </div>
        {totalAttempts > 0 && (
          <Badge variant="secondary" rounded="full">
            {totalAttempts}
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
                  index={totalAttempts - index - 1}
                  isLast={index === sortedAttempts.length - 1 && !hasNextPage}
                  lineColor={(nextAttempt || hasNextPage) ? 
                    (nextAttempt ? getStatusMeta(nextAttempt.status).line : getStatusMeta(sortedAttempts[index].status).line) 
                    : undefined}
                  onAction={onViewDetail}
                  isLoading={gradingId === attempt.id}
                />
              );
            })}

            {/* Load More Trigger */}
            {hasNextPage && (
              <div className="pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  startIcon={isFetchingNextPage && <Loader2 size={14} className="animate-spin" /> }
                >
                  {isFetchingNextPage ? "Đang tải..." : "Xem thêm..."}
                </Button>
              </div>
            )}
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
