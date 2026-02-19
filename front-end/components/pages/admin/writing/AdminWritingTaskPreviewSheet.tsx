"use client";

import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { WritingTaskResponse } from "@/types/writing";
import { displayName } from "@/lib/admin-writing-utils";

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
            <div className="text-sm text-muted-foreground">
              {task && (
                <Badge variant="outline" className="mt-1">
                  {task.taskType === "TASK_1" ? "Task 1" : "Task 2"} · {task.topic}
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
                className="rounded-lg border border-border w-full object-contain max-h-[240px]"
              />
            )}
            <div className="text-sm whitespace-pre-wrap border border-border rounded-lg p-4 bg-muted/30">
              {task.body}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
