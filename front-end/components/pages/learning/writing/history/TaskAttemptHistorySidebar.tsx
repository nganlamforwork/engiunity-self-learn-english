"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { WritingAttempt } from "@/types/writing";
import { PanelLeftOpen, PenLine } from "lucide-react";
import { TaskAttemptItem } from "./TaskAttemptItem";

interface TaskAttemptHistorySidebarProps {
  attempts: WritingAttempt[] | undefined;
  isLoading: boolean;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  onStartPractice: () => void;
  onViewDetail: (attemptId: string, status: string) => void;
}

export function TaskAttemptHistorySidebar({
  attempts,
  isLoading,
  isPreviewOpen,
  onTogglePreview,
  onStartPractice,
  onViewDetail
}: TaskAttemptHistorySidebarProps) {
  return (
    <div className={cn(
      "flex flex-col transition-all duration-300",
      isPreviewOpen ? "sticky top-8" : "w-full lg:max-w-4xl lg:mx-auto"
    )}>
      <div className="h-full flex flex-col pointer-events-auto overflow-hidden space-y-4">
        <div className="h-10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            {!isPreviewOpen && (
              <Button 
                onClick={onTogglePreview}
                variant="ghost" 
                size="sm" 
              >
                <PanelLeftOpen size={16}/> Xem lại đề bài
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
        
          {isLoading ? (
            <div className="py-8">
              <LoadingBlock size="sm" title="Đang tải lịch sử..." align="center" variant="block" />
            </div>
          ) : attempts && attempts.length > 0 ? (
            <ScrollArea className="flex-1 overflow-y-auto">
              <div className="space-y-4">
                {[...attempts].sort((a, b) => b.startedAt - a.startedAt).map((attempt) => (
                  <TaskAttemptItem 
                    key={attempt.id} 
                    attempt={attempt} 
                    onAction={onViewDetail}
                  />
                ))}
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
    </div>
  );
}
