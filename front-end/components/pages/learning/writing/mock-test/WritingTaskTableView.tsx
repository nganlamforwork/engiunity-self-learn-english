"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DifficultyBadge } from '@/components/ui/difficulty-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useDeleteWritingTask } from '@/hooks/features/use-admin-writing-tasks'; // We can re-use admin delete if it supports ownership at BE level, or check writing-service
import { WRITING_TASK_SOURCE_BADGE } from '@/lib/constants/writing-source-badges';
import { getSubtypeLabel } from '@/lib/constants/writing-task-subtypes';
import { WritingTaskResponse } from '@/types/writing';
import { format } from 'date-fns';
import { ArrowRight, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { CreateManualDialog } from './creation/CreateManualDialog';
import { PracticeModeDialog } from './PracticeModeDialog';
import { TaskPreviewDialog } from './TaskPreviewDialog';

interface WritingTaskTableViewProps {
  tasks: WritingTaskResponse[];
}

export const WritingTaskTableView: React.FC<WritingTaskTableViewProps> = ({ tasks }) => {
  const router = useRouter();
  const [editingTask, setEditingTask] = useState<WritingTaskResponse | null>(null);
  const [previewTask, setPreviewTask] = useState<WritingTaskResponse | null>(null);
  const [practiceTask, setPracticeTask] = useState<WritingTaskResponse | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPracticeModeOpen, setIsPracticeModeOpen] = useState(false);
  const deleteMutation = useDeleteWritingTask(); 

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa đề thi này?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleEdit = (task: WritingTaskResponse) => {
    setEditingTask(task);
    setIsEditDialogOpen(true);
  };

  const handlePreview = (task: WritingTaskResponse) => {
    setPreviewTask(task);
    setIsPreviewOpen(true);
  };

  const handlePractice = (task: WritingTaskResponse) => {
    setPracticeTask(task);
    setIsPracticeModeOpen(true);
  };

  return (
    <>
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

            return (
              <TableRow key={id} className="transition-colors group hover:bg-secondary/10">
                <TableCell className="py-4 font-medium">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col max-w-[500px]">
                      <span className="font-bold text-base line-clamp-2">
                        {name || topic}
                      </span>
                      <span className="text-xs text-muted-foreground font-normal line-clamp-2 italic">
                        {task.body.substring(0, 200)}...
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary" size="sm" className="rounded-full">
                    {taskType === 'TASK_1' ? "Task 1" : "Task 2"}
                  </Badge>
                </TableCell>
                <TableCell className="text-center font-medium text-sm text-muted-foreground">
                  {getSubtypeLabel(taskSubtype)}
                </TableCell>
                <TableCell className="text-center">
                  <DifficultyBadge difficulty={difficulty} size="sm" />
                </TableCell>
                <TableCell className="text-center">
                  <SourceBadge variant={sourceInfo.variant} label={sourceInfo.label} size="sm" />
                </TableCell>
                <TableCell className="text-muted-foreground font-medium text-sm whitespace-nowrap">
                   {format(new Date(updatedAt || createdAt), 'dd/MM/yyyy')}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handlePreview(task)}
                      startIcon={<Eye />}
                      className="font-bold hover:bg-muted"
                    >
                      Xem trước
                    </Button>
                    
                    {(task.attemptCount ?? 0) > 0 ? (
                      <Button 
                        variant="success" 
                        mode="subtle"
                        size="sm" 
                        className="font-bold group/btn"
                        onClick={() => router.push(`/learning/writing/task/${id}/history`)}
                        endIcon={<ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />}
                      >
                        Lịch sử làm
                      </Button>
                    ) : (
                      <Button 
                        variant="brandPrimary"
                        mode="subtle" 
                        size="sm" 
                        className="font-bold group/btn"
                        onClick={() => handlePractice(task)}
                        endIcon={<ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />}
                      >
                        Luyện tập
                      </Button>
                    )}

                    {source !== 'SYSTEM' && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                            <MoreHorizontal size={16} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(task)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleDelete(id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>

    <CreateManualDialog
      open={isEditDialogOpen}
      onOpenChange={setIsEditDialogOpen}
      task={editingTask}
    />

    <TaskPreviewDialog
      open={isPreviewOpen}
      onOpenChange={setIsPreviewOpen}
      task={previewTask}
      onBackToSelection={() => setIsPracticeModeOpen(true)}
    />

    <PracticeModeDialog
      open={isPracticeModeOpen}
      onOpenChange={setIsPracticeModeOpen}
      taskId={practiceTask?.id || null}
      onShowPreview={() => {
        if (practiceTask) {
          setPreviewTask(practiceTask);
          setIsPreviewOpen(true);
        }
      }}
    />
    </>
  );
};
