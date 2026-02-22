"use client";

import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { displayName } from "@/lib/admin-writing-utils";
import type { WritingTaskResponse } from "@/types/writing";

interface AdminWritingTaskPreviewSheetProps {
  task: WritingTaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminWritingTaskPreviewSheet({
  task,
  open,
  onOpenChange,
}: AdminWritingTaskPreviewSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{task ? displayName(task) : ""}</SheetTitle>
          <SheetDescription asChild>
            <div>
              {task && (
                <Badge variant="secondary">
                  {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                </Badge>
              )}
            </div>
          </SheetDescription>
        </SheetHeader>
        {task && (
          <div className="mt-4 space-y-4">
            {task.illustrationImageUrl && (
              <img
                src={task.illustrationImageUrl}
                alt="Illustration"
                className="w-full object-contain max-h-[240px]"
              />
            )}
            <p className="text-sm whitespace-pre-wrap">
              {task.body}
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
