"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { WritingTaskResponse } from "@/types/writing";
import { BookOpen } from "lucide-react";
import Image from "next/image";

interface AttemptTaskAccordionProps {
  task: WritingTaskResponse;
}

export function AttemptTaskAccordion({ task }: AttemptTaskAccordionProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem
        value="task-details"
        className="border-primary/20 bg-primary-subtle/30 shadow-none"
      >
        <AccordionTrigger className="px-6 hover:bg-primary-subtle/50 transition-colors">
          <div className="flex items-center gap-3 text-primary">
            <BookOpen size={20} />
            <span className="text-lg font-bold">Xem đề bài chi tiết</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-6 pb-6 pt-2">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge variant="secondary" rounded="full" className="px-3">
                {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
              </Badge>
              {task.difficulty != null && (
                <DifficultyBadge difficulty={task.difficulty} size="sm" />
              )}
              <Badge variant="secondary" rounded="full" className="gap-1.5 px-3">
                <span className="text-xs font-bold">
                  {getSubtypeLabel(task.taskSubtype || "")}
                </span>
              </Badge>
            </div>
            <h2 className="text-xl font-bold">{task.name || task.topic}</h2>
            {task.illustrationImageUrl && (
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-white border border-border/50">
                <Image
                  src={task.illustrationImageUrl}
                  alt={task.topic}
                  fill
                  className="object-contain p-4"
                />
              </div>
            )}
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div
                dangerouslySetInnerHTML={{ __html: task.body }}
                className="text-base leading-relaxed whitespace-pre-wrap font-medium text-foreground/90"
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
