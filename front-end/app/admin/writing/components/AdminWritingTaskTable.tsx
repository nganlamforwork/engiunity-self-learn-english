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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { Pagination } from "@/components/ui/pagination";
import type { WritingTaskResponse } from "@/types/writing";
import type { AdminWritingTaskFilter } from "../types";
import { displayName } from "../utils";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Eye, FileText, MoreHorizontal, Trash2 } from "lucide-react";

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
  const hasFilter = !!filters.source || !!filters.taskType;
  const emptyDescription = hasFilter
    ? "Thử đổi bộ lọc hoặc thêm đề thi SYSTEM mới."
    : "Nhấn Thêm đề thi để tạo đề Writing (SYSTEM).";
  const showAddAction = !hasFilter;

  return (
    <div className="rounded-xl border border-border overflow-hidden shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="font-bold py-4">Tên / Topic</TableHead>
            <TableHead className="font-bold">Nguồn</TableHead>
            <TableHead className="font-bold">Loại</TableHead>
            <TableHead className="font-bold">Độ khó</TableHead>
            <TableHead className="font-bold">Nhãn nguồn</TableHead>
            <TableHead className="font-bold">Ngày tạo</TableHead>
            <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="p-0">
                <LoadingBlock
                  size="sm"
                  title="Đang tải..."
                  className="min-h-[200px] py-8"
                />
              </TableCell>
            </TableRow>
          ) : tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="p-0">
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
                    className="font-medium text-foreground max-w-[260px] truncate"
                    title={displayName(task)}
                  >
                    {displayName(task)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{task.topic}</div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-md font-medium",
                      task.source === "SYSTEM" &&
                        "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/10 dark:text-slate-400",
                      task.source === "USER" &&
                        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
                      task.source === "AI" &&
                        "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-400"
                    )}
                  >
                    {task.source}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="rounded-md font-medium">
                    {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {task.difficulty ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-md",
                        task.difficulty === "HARD" &&
                          "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-500",
                        task.difficulty === "MEDIUM" &&
                          "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400",
                        task.difficulty === "EASY" &&
                          "border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-500"
                      )}
                    >
                      {task.difficulty}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">—</span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[120px] truncate">
                  {task.sourceLabel || "—"}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {task.createdAt
                    ? format(new Date(task.createdAt), "dd/MM/yyyy HH:mm")
                    : "—"}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[180px]">
                      <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => onPreview(task)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Xem nhanh
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(task)}>
                        <FileText className="mr-2 h-4 w-4" />
                        Sửa tên & metadata
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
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
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {totalPages > 0 && (
        <div className="border-t border-border p-3 flex justify-center">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
            className="mt-0"
          />
        </div>
      )}
    </div>
  );
}
