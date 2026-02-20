"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SourceBadge } from '@/components/ui/source-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { WRITING_TASK_SOURCE_BADGE } from '@/lib/constants/writing-source-badges';
import { getSubtypeLabel } from '@/lib/constants/writing-task-subtypes';
import { WritingTaskDifficulty, WritingTaskResponse } from '@/types/writing';
import { format } from 'date-fns';
import { ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

interface WritingTaskTableViewProps {
  tasks: WritingTaskResponse[];
}

const DIFFICULTY_CONFIG: Record<WritingTaskDifficulty, { label: string; variant: "success" | "warning" | "destructive" }> = {
  EASY: { label: "Dễ", variant: "success" },
  MEDIUM: { label: "Trung bình", variant: "warning" },
  HARD: { label: "Khó", variant: "destructive" },
};

export const WritingTaskTableView: React.FC<WritingTaskTableViewProps> = ({ tasks }) => {
  return (
    <TableContainer className="border border-border/50 rounded-2xl overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/30 hover:bg-secondary/30">
            <TableHead className="font-bold py-4">Đề bài</TableHead>
            <TableHead className="font-bold text-center">Loại</TableHead>
            <TableHead className="font-bold text-center">Dạng bài</TableHead>
            <TableHead className="font-bold text-center">Độ khó</TableHead>
            <TableHead className="font-bold text-center">Nguồn</TableHead>
            <TableHead className="font-bold">Cập nhật</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const { id, name, topic, taskType, taskSubtype, source, difficulty, updatedAt, createdAt } = task;
            const sourceInfo = WRITING_TASK_SOURCE_BADGE[source];
            const difficultyInfo = difficulty ? DIFFICULTY_CONFIG[difficulty] : null;
            const practiceUrl = `/learning/writing/test/${id}`;

            return (
              <TableRow key={id} className="transition-colors group hover:bg-secondary/10">
                <TableCell className="py-4 font-medium">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <BookOpen size={20} />
                    </div>
                    <div className="flex flex-col max-w-[400px]">
                      <span className="font-bold text-base truncate">
                        {name || topic}
                      </span>
                      <span className="text-xs text-muted-foreground font-normal line-clamp-1 italic">
                        {task.body.substring(0, 100)}...
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="brandPrimary" size="xs" className="rounded-full shadow-none font-bold">
                    {taskType === 'TASK_1' ? "Task 1" : "Task 2"}
                  </Badge>
                </TableCell>
                <TableCell className="text-center font-medium text-sm text-muted-foreground">
                  {getSubtypeLabel(taskSubtype)}
                </TableCell>
                <TableCell className="text-center">
                  {difficultyInfo && (
                    <Badge variant={difficultyInfo.variant} mode="subtle" size="xs" className="rounded-full font-bold">
                      {difficultyInfo.label}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  <SourceBadge variant={sourceInfo.variant} label={sourceInfo.label} size="xs" />
                </TableCell>
                <TableCell className="text-muted-foreground font-medium text-xs whitespace-nowrap">
                   {format(new Date(updatedAt || createdAt), 'dd/MM/yyyy')}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <Link href={practiceUrl}>
                    <Button variant="ghost" size="sm" className="font-bold gap-2 text-primary hover:bg-primary-subtle rounded-xl">
                      Luyện tập
                      <ArrowRight size={16} />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
