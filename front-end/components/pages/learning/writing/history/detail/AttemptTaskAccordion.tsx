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
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary px-1">
        <BookOpen size={20} />
        <h3 className="text-xl font-bold">Xem lại đề bài</h3>
      </div>

      <Accordion type="single" collapsible className="w-full border-none">
        <AccordionItem value="task-details" className="border rounded-2xl bg-card overflow-hidden">
          <AccordionTrigger className="px-6">
            <div className="flex flex-wrap gap-2 items-center text-left">
              <Badge variant="secondary" rounded="full">
                {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
              </Badge>
              {task.difficulty != null && (
                <DifficultyBadge difficulty={task.difficulty} size="sm" />
              )}
              <Badge variant="secondary" rounded="full">
                <span className="text-xs font-bold">
                  {getSubtypeLabel(task.taskSubtype || "")}
                </span>
              </Badge>
              <span className="text-lg font-bold text-foreground ml-2 leading-none">
                {task.name || task.topic}
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-6 space-y-4 border-t">
            {task.illustrationImageUrl && (
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden max-w-2xl mx-auto">
                <Image
                  src={task.illustrationImageUrl}
                  alt={task.topic}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div
                dangerouslySetInnerHTML={{ __html: task.body }}
                className="text-base leading-relaxed whitespace-pre-wrap font-medium text-foreground"
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
