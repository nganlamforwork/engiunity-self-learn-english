"use client";

import { Badge } from "@/components/ui/badge";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Textarea } from "@/components/ui/textarea";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { cn } from "@/lib/utils";
import { WritingTaskResponse } from "@/types/writing";
import { BookOpen, Tag } from "lucide-react";
import Image from "next/image";
import React from "react";

interface WritingPracticeWorkspaceProps {
  task: WritingTaskResponse;
  content: string;
  onContentChange: (value: string) => void;
  wordCount: number;
  wordCountStatus: {
    color: string;
    label: string;
    icon: React.ReactNode;
  };
  disabled?: boolean;
  onDisabledClick?: () => void;
  hasStarted?: boolean;
  isPaused?: boolean;
}

export const WritingPracticeWorkspace: React.FC<WritingPracticeWorkspaceProps> = ({
  task,
  content,
  onContentChange,
  wordCount,
  wordCountStatus,
  disabled,
  onDisabledClick,
  hasStarted,
  isPaused
}) => {
  const targetWords = task.taskType === "TASK_1" ? 150 : 250;

  return (
    <div className="flex-1 overflow-hidden h-[calc(100vh-64px)]">
      <ResizablePanelGroup direction="horizontal">
        {/* Left Panel: Task Info */}
        <ResizablePanel defaultSize={40} minSize={30} maxSize={60} className="bg-background">
          <div className="h-full flex flex-col p-6 overflow-y-auto custom-scrollbar">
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
                  {getSubtypeLabel(task.taskSubtype)}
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
                    <p className="text-base leading-relaxed whitespace-pre-wrap font-medium text-foreground">
                      {task.body}
                    </p>
                  </div>
                </div>
              </div>

              {/* Instructions/Notes */}
              {task.notes && (
                <div className="p-4 rounded-2xl bg-secondary/50 border border-border/50 italic text-sm text-muted-foreground">
                  {task.notes}
                </div>
              )}
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Right Panel: Editor */}
        <ResizablePanel defaultSize={60}>
          <div className="h-full flex flex-col relative group">
            {disabled && onDisabledClick && (
              <div 
                className="absolute inset-0 z-10 cursor-not-allowed" 
                onClick={onDisabledClick}
              />
            )}
            <Textarea
              className="flex-1 resize-none border-none focus-visible:ring-0 p-8 pt-10 text-lg leading-relaxed bg-transparent font-medium"
              placeholder={
                isPaused ? "Bài làm đang tạm dừng. Bấm tiếp tục để viết tiếp..." :
                (!hasStarted ? "Bấm Bắt đầu để làm bài..." : "Bắt đầu viết bài của bạn ở đây...")
              }
              value={content}
              onChange={(e) => onContentChange(e.target.value)}
              spellCheck={false}
              disabled={disabled}
            />

            {/* Word Count Indicator */}
            <div className="flex items-center justify-end px-6 py-4 border-t bg-background backdrop-blur-sm">
               <div className={cn(
                 "flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-bold transition-all",
                 wordCountStatus.color
               )}>
                 {wordCountStatus.icon}
                 <span>{wordCount} / {targetWords} words</span>
               </div>
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
