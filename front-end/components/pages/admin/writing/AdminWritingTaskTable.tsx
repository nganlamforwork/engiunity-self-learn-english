"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { SourceBadge } from "@/components/ui/source-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { displayName } from "@/lib/admin-writing-utils";
import { WRITING_TASK_SOURCE_BADGE } from "@/lib/constants/writing-source-badges";
import { cn } from "@/lib/utils";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";
import type { WritingTaskResponse } from "@/types/writing";
import { format } from "date-fns";
import { Check, Copy, Eye, FileText, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

interface AdminWritingTaskTableProps {
  tasks: WritingTaskResponse[];
  isLoading: boolean;
  filters: AdminWritingTaskFilter;
  onPreview: (task: WritingTaskResponse) => void;
  onEdit: (task: WritingTaskResponse) => void;
  onDelete: (task: WritingTaskResponse) => void;
  onAddTask: () => void;
  isDeletePending?: boolean;
  selectedIds?: Set<string>;
  onSelectionChange?: (id: string) => void;
  onToggleAll?: () => void;
  isAllSelected?: boolean;
}

function IdCell({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopied(true);
    toast.success("Đã sao chép ID");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2 group/id">
      <code className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded transition-colors group-hover/id:bg-muted group-hover/id:text-foreground">
        {id.slice(-6).toUpperCase()}
      </code>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 opacity-0 group-hover/id:opacity-100 transition-opacity"
        onClick={handleCopy}
      >
        {copied ? (
          <Check size={12} className="text-success" />
        ) : (
          <Copy size={12} className="text-muted-foreground" />
        )}
      </Button>
    </div>
  );
}

export function AdminWritingTaskTable({
  tasks,
  isLoading,
  filters,
  onPreview,
  onEdit,
  onDelete,
  onAddTask,
  isDeletePending,
  selectedIds = new Set(),
  onSelectionChange,
  onToggleAll,
  isAllSelected,
}: AdminWritingTaskTableProps) {
  const hasFilter =
    !!filters.source ||
    !!filters.taskType ||
    !!filters.searchBody?.trim() ||
    !!filters.search?.trim();
  const emptyDescription = hasFilter
    ? "Thử đổi bộ lọc hoặc thêm đề thi SYSTEM mới."
    : "Nhấn Thêm đề thi để tạo đề Writing (SYSTEM).";
  const showAddAction = !hasFilter;

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="w-12 px-4">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={onToggleAll}
                aria-label="Chọn tất cả"
              />
            </TableHead>
            <TableHead className="font-bold py-4">Tên</TableHead>
            <TableHead className="font-bold">ID</TableHead>
            <TableHead className="font-bold">Loại nguồn</TableHead>
            <TableHead className="font-bold">Loại</TableHead>
            <TableHead className="font-bold">Chủ đề</TableHead>
            <TableHead className="font-bold">Chủ đề phụ</TableHead>
            <TableHead className="font-bold">Độ khó</TableHead>
            <TableHead className="font-bold">Nguồn</TableHead>
            <TableHead className="font-bold">Ngày tạo</TableHead>
            <TableHead className="font-bold">Ngày xóa</TableHead>
            <TableHead className="font-bold">Người xóa</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={13} className="p-0">
                <LoadingBlock
                  size="sm"
                  title="Đang tải..."
                  className="min-h-[200px] py-8"
                />
              </TableCell>
            </TableRow>
          ) : tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={13} className="p-0">
                <EmptyState
                  icon={FileText}
                  title="Không có đề thi"
                  description={emptyDescription}
                  actionLabel={showAddAction ? "Thêm đề thi" : undefined}
                  onAction={showAddAction ? onAddTask : undefined}
                  variant="ghost"
                />
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow 
                key={task.id} 
                className={cn(
                  "transition-colors group",
                  selectedIds.has(task.id) && "bg-primary/5 hover:bg-primary-subtle"
                )}
              >
                <TableCell className="px-4">
                  <Checkbox
                    checked={selectedIds.has(task.id)}
                    onCheckedChange={() => onSelectionChange?.(task.id)}
                    aria-label={`Chọn ${displayName(task)}`}
                  />
                </TableCell>
                <TableCell>
                  <div
                    className="font-medium text-foreground max-w-[200px]"
                    title={displayName(task)}
                  >
                    {displayName(task)}
                  </div>
                </TableCell>
                <TableCell>
                  <IdCell id={task.id} />
                </TableCell>
                <TableCell>
                  <SourceBadge
                    variant={WRITING_TASK_SOURCE_BADGE[task.source].variant}
                    label={WRITING_TASK_SOURCE_BADGE[task.source].label}
                    size="sm"
                  />
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm max-w-[140px] truncate">
                  {task.topic || "—"}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[120px] truncate">
                  {task.subtopic || "—"}
                </TableCell>
                <TableCell>
                  {task.difficulty ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-md",
                        task.difficulty === "HARD" &&
                          "border-warning bg-warning-subtle text-warning",
                        task.difficulty === "MEDIUM" &&
                          "border-info bg-info-subtle text-info",
                        task.difficulty === "EASY" &&
                          "border-success bg-success-subtle text-success"
                      )}
                    >
                      {task.difficulty}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">—</span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[100px] truncate">
                  {task.sourceLabel || "—"}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {task.createdAt
                    ? format(new Date(task.createdAt), "HH:mm • dd/MM/yyyy")
                    : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                  {task.deletedAt
                    ? format(new Date(task.deletedAt), "HH:mm • dd/MM/yyyy")
                    : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {task.deletedBy ?? "—"}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onPreview(task)}
                      title="Xem nhanh"
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(task)}
                      title="Sửa đề thi"
                    >
                      <Pencil size={16} />
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                        >
                          <MoreHorizontal size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[160px]">
                        <DropdownMenuLabel>Hành động khác</DropdownMenuLabel>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-600 dark:text-red-400 cursor-pointer"
                              onSelect={(e) => e.preventDefault()}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa đề thi
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Xác nhận xóa đề thi?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Đề &quot;{displayName(task)}&quot; sẽ bị xóa. Hành động này không thể
                                hoàn tác.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Hủy</AlertDialogCancel>
                              <AlertDialogAction asChild>
                                <Button
                                  variant="destructive"
                                  onClick={() => onDelete(task)}
                                  isLoading={isDeletePending}
                                >
                                  Xóa
                                </Button>
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  );
}
