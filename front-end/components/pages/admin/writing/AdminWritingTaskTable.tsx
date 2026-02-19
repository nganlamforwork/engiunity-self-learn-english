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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { Pagination } from "@/components/ui/pagination";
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
import { Eye, FileText, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface AdminWritingTaskTableProps {
  tasks: WritingTaskResponse[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  filters: AdminWritingTaskFilter;
  onPageChange: (page: number) => void;
  onPreview: (task: WritingTaskResponse) => void;
  onEdit: (task: WritingTaskResponse) => void;
  onDelete: (task: WritingTaskResponse) => void;
  onAddTask: () => void;
  isDeletePending?: boolean;
}

export function AdminWritingTaskTable({
  tasks,
  isLoading,
  page,
  totalPages,
  filters,
  onPageChange,
  onPreview,
  onEdit,
  onDelete,
  onAddTask,
  isDeletePending,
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
    <div className="rounded-xl border border-border overflow-hidden shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="font-bold py-4">Tên</TableHead>
            <TableHead className="font-bold">Loại nguồn</TableHead>
            <TableHead className="font-bold">Loại</TableHead>
            <TableHead className="font-bold">Chủ đề</TableHead>
            <TableHead className="font-bold">Chủ đề phụ</TableHead>
            <TableHead className="font-bold">Độ khó</TableHead>
            <TableHead className="font-bold">Nguồn</TableHead>
            <TableHead className="font-bold">Ngày tạo</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={9} className="p-0">
                <LoadingBlock
                  size="sm"
                  title="Đang tải..."
                  className="min-h-[200px] py-8"
                />
              </TableCell>
            </TableRow>
          ) : tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="p-0">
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
              <TableRow key={task.id} className="transition-colors group">
                <TableCell>
                  <div
                    className="font-medium text-foreground max-w-[200px]"
                    title={displayName(task)}
                  >
                    {displayName(task)}
                  </div>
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
                <TableCell className="text-sm text-muted-foreground">
                  {task.createdAt
                    ? format(new Date(task.createdAt), "HH:mm • dd/MM/yyyy")
                    : "—"}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => onPreview(task)}
                      title="Xem nhanh"
                    >
                      <Eye size={16} className="text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => onEdit(task)}
                      title="Sửa đề thi"
                    >
                      <Pencil size={16} className="text-muted-foreground" />
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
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
      </div>
      {totalPages > 0 && (
        <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        className="mt-0"
      />
      )}</>
  );
}
