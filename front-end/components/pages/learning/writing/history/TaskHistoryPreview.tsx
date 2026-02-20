"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { cn } from "@/lib/utils";
import { WritingTaskResponse } from "@/types/writing";
import { BookOpen, PanelLeftClose, Tag } from "lucide-react";
import Image from "next/image";

interface TaskHistoryPreviewProps {
  task: WritingTaskResponse;
  isOpen: boolean;
  onClose: () => void;
}

export function TaskHistoryPreview({ task, isOpen, onClose }: TaskHistoryPreviewProps) {
  return (
    <div 
      className={cn(
        "flex-col overflow-hidden transition-all duration-300",
        isOpen ? "flex" : "hidden"
      )}
    >
      <div className="h-full flex flex-col pointer-events-auto overflow-hidden space-y-4">
        {/* Header with toggle */}
        <div className="flex justify-between items-center shrink-0">
          <h3 className="font-bold text-foreground">Đề bài chi tiết</h3>
          <Button 
            onClick={onClose}
            variant="ghost" 
            size="sm" 
          >
            <PanelLeftClose size={16}/> Thu gọn
          </Button>
        </div>
        <Separator  />

        <ScrollArea className="flex-1 overflow-y-auto">
            <div className="space-y-4">
              {/* Metadata */}
              <div className="flex flex-wrap gap-2 items-center">
                <Badge variant="secondary" rounded="full" className="px-3">
                  {task.taskType === 'TASK_1' ? "Task 1" : "Task 2"}
                </Badge>
                {task.difficulty != null && (
                  <DifficultyBadge difficulty={task.difficulty} size="sm" />
                )}
                <Badge variant="secondary" rounded="full" className="gap-1.5 px-3">
                  <Tag size={12} className="text-primary" />
                  {getSubtypeLabel(task.taskSubtype || "")}
                </Badge>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-primary">
                  <BookOpen size={16} />
                  <span className="text-xs font-bold uppercase">{task.topic}</span>
                </div>
                <h2 className="text-2xl font-bold">
                  {task.name || task.topic}
                </h2>
              </div>

              {/* Task Content */}
              <div className="space-y-4">
                {task.illustrationImageUrl && (
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden">
                    <Image
                      src={task.illustrationImageUrl}
                      alt={task.topic}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-contain p-2"
                    />
                  </div>
                )}
                
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: task.body }} className="text-base leading-relaxed whitespace-pre-wrap font-medium text-foreground/90" />
                </div>
              </div>

              {/* Instructions/Notes */}
              {task.notes && (
                <div className="p-4 rounded-2xl bg-secondary/50 border border-border/50 italic text-sm text-muted-foreground">
                  {task.notes}
                </div>
              )}
            </div>
        </ScrollArea>
      </div>
    </div>
  );
}
