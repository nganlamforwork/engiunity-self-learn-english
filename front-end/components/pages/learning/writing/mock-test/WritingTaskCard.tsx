"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { SourceBadge } from "@/components/ui/source-badge";
import { useActiveWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { WRITING_TASK_SOURCE_BADGE } from "@/lib/constants/writing-source-badges";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { WritingTaskResponse } from "@/types/writing";
import { format } from "date-fns";
import { ArrowRight, BookOpen, Clock, Eye, Tag } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import { PracticeModeDialog } from "./PracticeModeDialog";
import { ResumeAttemptAlertDialog } from "./ResumeAttemptAlertDialog";
import { Task2Thumbnail } from "./Task2Thumbnail";
import { TaskPreviewDialog } from "./TaskPreviewDialog";

interface WritingTaskCardProps {
  task: WritingTaskResponse;
}

export const WritingTaskCard = ({ task }: WritingTaskCardProps) => {
  const { id, name, topic, taskType, taskSubtype, source, difficulty, updatedAt, createdAt, illustrationImageUrl, attemptCount, inProgressAttemptId } = task;
  const router = useRouter();
  
  console.log("Task attempt details:", { id, attemptCount, inProgressAttemptId });
  
  const sourceInfo = WRITING_TASK_SOURCE_BADGE[source];
  const [showPreview, setShowPreview] = React.useState(false);
  const [showPracticeMode, setShowPracticeMode] = React.useState(false);
  const [showResumeAlert, setShowResumeAlert] = React.useState(false);

  const { data: activeTaskAttempt } = useActiveWritingAttempt(id);

  const handleStartPractice = () => {
    if (inProgressAttemptId || activeTaskAttempt) {
      setShowResumeAlert(true);
    } else {
      setShowPracticeMode(true);
    }
  };

  return (
    <>
      <Card className="group overflow-hidden transition-all hover:shadow-xl flex flex-col h-full">
        {/* Thumbnail / Header */}
        <div className="relative h-40 w-full overflow-hidden bg-secondary">
          {illustrationImageUrl ? (
            <Image 
              src={illustrationImageUrl} 
              alt={topic} 
              fill 
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : taskType === 'TASK_2' ? (
            <Task2Thumbnail subtype={taskSubtype} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-primary/20">
              <BookOpen size={64} strokeWidth={1} />
            </div>
          )}
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant="secondary" rounded="full">
              {taskType === 'TASK_1' ? "Task 1" : "Task 2"}
            </Badge>
            <DifficultyBadge difficulty={difficulty} />
          </div>
          <div className="absolute top-3 right-3">
            <SourceBadge variant={sourceInfo.variant} label={sourceInfo.label} size="sm" showIcon={true} className="rounded-full"/>
          </div>
        </div>

        <CardHeader>
            <CardTitle className="text-lg font-bold line-clamp-2 leading-tight">
              {name || topic}
            </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
               <Tag size={12} className="text-primary" />
               <span className="truncate">{getSubtypeLabel(taskSubtype)}</span>
            </div>
          <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
            {task.body}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <Clock size={12} className="text-primary" />
            <span>Cập nhật: {format(new Date(updatedAt || createdAt), 'dd/MM/yyyy')}</span>
          </div>
        </CardContent>

        <CardFooter className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Button 
            variant="ghost" 
            className="w-full group"
            onClick={() => setShowPreview(true)}
            startIcon={<Eye />}
          >
            Xem trước
          </Button>
          {(attemptCount ?? 0) > 0 ? (
            <Button 
              variant="success"
              mode="subtle"
              className="w-full font-bold group"
              onClick={() => router.push(`/learning/writing/task/${id}/history`)}
              endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" size={16} />}
            >
              Lịch sử làm
            </Button>
          ) : (
            <Button 
              className="w-full font-bold group"
              onClick={handleStartPractice}
              endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" size={16} />}
            >
              Luyện tập
            </Button>
          )}
        </CardFooter>
      </Card>

      <TaskPreviewDialog 
        task={task} 
        open={showPreview} 
        onOpenChange={setShowPreview} 
        onBackToSelection={handleStartPractice}
      />

      <PracticeModeDialog
        taskId={id}
        open={showPracticeMode}
        onOpenChange={setShowPracticeMode}
        onShowPreview={() => setShowPreview(true)}
      />

      <ResumeAttemptAlertDialog
        taskId={id}
        inProgressAttemptId={inProgressAttemptId || activeTaskAttempt?.id || ""}
        open={showResumeAlert}
        onOpenChange={setShowResumeAlert}
        onStartNew={() => setShowPracticeMode(true)}
      />
    </>
  );
};
