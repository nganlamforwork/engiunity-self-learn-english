"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { WritingTaskResponse } from "@/types/writing";
import { ArrowLeft, ArrowRight, BookOpen, Eye, Tag } from "lucide-react";
import Image from "next/image";
import React from "react";
import { PracticeModeDialog } from "./PracticeModeDialog";

interface TaskPreviewDialogProps {
  task: WritingTaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBackToSelection?: () => void;
}

export function TaskPreviewDialog({ task, open, onOpenChange, onBackToSelection }: TaskPreviewDialogProps) {
  const [showPracticeMode, setShowPracticeMode] = React.useState(false);
  if (!task) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              <Eye size={20} className="text-primary" />
              Xem trước đề bài
            </DialogTitle>
            <DialogDescription>
              Xem trước nội dung chi tiết của đề bài trước khi bắt đầu luyện tập.
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="space-y-4">
            {/* Header Metadata */}
            <div className="flex flex-wrap gap-2 items-center">
              <Badge variant="secondary" rounded="full">
                {task.taskType === 'TASK_1' ? "Task 1" : "Task 2"}
              </Badge>
              {task.difficulty != null && (
                <DifficultyBadge difficulty={task.difficulty} size="sm" />
              )}
              <Badge variant="secondary" rounded="full" className="gap-1.5">
                <Tag size={10} className="text-primary" />
                {getSubtypeLabel(task.taskSubtype)}
              </Badge>
            </div>

            {/* Title & Topic */}
            <div className="bg-secondary rounded-2xl p-4 border border-border space-y-1">
               {task.name && task.topic && (
                  <div className="flex items-center gap-1.5 text-primary">
                     <BookOpen size={16} />
                     <span className="text-xs">{task.topic}</span>
                  </div>
               )}
               <h3 className="text-xl font-bold leading-tight text-foreground">
                  {task.name || task.topic}
               </h3>
            </div>

            {/* Content Body */}
            <div className="space-y-2">
               <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-primary">Nội dung đề bài</h4>
               </div>
               <div className="bg-secondary rounded-2xl p-4 border border-border">
                  {task.illustrationImageUrl && (
                      <div className="relative aspect-video w-full max-w-2xl max-h-[320px] mx-auto overflow-hidden mb-4">
                          <Image 
                              src={task.illustrationImageUrl} 
                              alt={task.topic} 
                              fill 
                              className="object-contain"
                          />
                      </div>
                  )}
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                      <p className="text-base leading-relaxed whitespace-pre-wrap font-medium">
                          {task.body}
                      </p>
                  </div>
               </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Để sau
            </Button>
            {onBackToSelection ? (
              <Button 
                className="group" 
                onClick={() => {
                  onOpenChange(false);
                  onBackToSelection();
                }}
                startIcon={<ArrowLeft className="group-hover:-translate-x-1 transition-transform" size={18} />}
              >
                Quay lại chọn chế độ
              </Button>
            ) : (
              <Button 
                className="group" 
                onClick={() => setShowPracticeMode(true)}
                endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />}
              >
                Bắt đầu luyện tập
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PracticeModeDialog
        open={showPracticeMode}
        onOpenChange={setShowPracticeMode}
        taskId={task.id}
        onShowPreview={() => onOpenChange(true)}
      />
    </>
  );
}
