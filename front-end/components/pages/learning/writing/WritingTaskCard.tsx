"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SourceBadge } from "@/components/ui/source-badge";
import { WRITING_TASK_SOURCE_BADGE } from "@/lib/constants/writing-source-badges";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { WritingTaskDifficulty, WritingTaskResponse } from "@/types/writing";
import { format } from "date-fns";
import { ArrowRight, BookOpen, Clock, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface WritingTaskCardProps {
  task: WritingTaskResponse;
}

const DIFFICULTY_CONFIG: Record<WritingTaskDifficulty, { label: string; variant: "success" | "warning" | "destructive" }> = {
  EASY: { label: "Dễ", variant: "success" },
  MEDIUM: { label: "Trung bình", variant: "warning" },
  HARD: { label: "Khó", variant: "destructive" },
};

export const WritingTaskCard = ({ task }: WritingTaskCardProps) => {
  const { id, name, topic, taskType, taskSubtype, source, difficulty, updatedAt, createdAt, illustrationImageUrl } = task;
  
  const sourceInfo = WRITING_TASK_SOURCE_BADGE[source];
  const difficultyInfo = difficulty ? DIFFICULTY_CONFIG[difficulty] : null;
  const practiceUrl = `/learning/writing/test/${id}`;

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-xl flex flex-col h-full bg-card/50 backdrop-blur-sm border-border/50">
      {/* Thumbnail / Header */}
      <div className="relative h-40 w-full overflow-hidden bg-secondary/30">
        {illustrationImageUrl ? (
          <Image 
            src={illustrationImageUrl} 
            alt={topic} 
            fill 
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-primary/20">
            <BookOpen size={64} strokeWidth={1} />
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="brandPrimary" className="rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm">
            {taskType === 'TASK_1' ? "Task 1" : "Task 2"}
          </Badge>
          {difficultyInfo && (
            <Badge variant={difficultyInfo.variant} mode="subtle" className="rounded-full px-2 py-0.5 text-[10px] font-bold">
              {difficultyInfo.label}
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <SourceBadge variant={sourceInfo.variant} label={sourceInfo.label} size="xs" showIcon={true} />
        </div>
      </div>

      <CardHeader className="pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg font-bold line-clamp-2 min-h-[3.5rem] leading-tight">
            {name || topic}
          </CardTitle>
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
             <Tag size={12} className="text-primary/70" />
             <span className="truncate">{getSubtypeLabel(taskSubtype)}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4 pt-0">
        <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
          {task.body}
        </p>

        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium pt-2 border-t border-border/40">
          <Clock size={12} className="text-primary/60" />
          <span>Cập nhật: {format(new Date(updatedAt || createdAt), 'dd/MM/yyyy')}</span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Link href={practiceUrl} className="w-full">
          <Button 
            className="w-full font-bold group shadow-lg shadow-primary/10"
            endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" size={16} />}
          >
            Luyện tập ngay
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};
