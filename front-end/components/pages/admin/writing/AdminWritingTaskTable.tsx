"use client";

import { CopyButton } from "@/components/copy-button";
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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { cn } from "@/lib/utils";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";
import type { WritingTaskResponse } from "@/types/writing";
import { format } from "date-fns";
import { Eye, FileText, MoreHorizontal, Pencil, Settings2, Trash2 } from "lucide-react";
import { useState } from "react";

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
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    taskType: true,
    taskSubtype: true,
    topic: true,
    subtopic: false,
    difficulty: true,
    sourceLabel: false,
    createdAt: true,
    deletedAt: false,
    deletedBy: false,
  });

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const columns = [
    { key: "id", label: "ID", required: true },
    { key: "name", label: "Tên", required: true },
    { key: "sourceType", label: "Loại nguồn", required: true },
    { key: "taskType", label: "Loại", required: true },
    { key: "taskSubtype", label: "Kiểu bài" },
    { key: "topic", label: "Chủ đề" },
    { key: "subtopic", label: "Chủ đề phụ" },
    { key: "difficulty", label: "Độ khó" },
    { key: "sourceLabel", label: "Nguồn" },
    { key: "createdAt", label: "Ngày tạo" },
    { key: "deletedAt", label: "Ngày xóa" },
    { key: "deletedBy", label: "Người xóa" },
  ];

  const visibleCount = Object.entries(visibleColumns).filter(([key, val]) => {
     // only count the ones that ARE toggleable (not hardcoded in the list)
     // actually totalColSpan should match the active columns in TableHeader
     return val;
  }).length;
  // 4 hardcoded (ID, Name, SourceType, TaskType) + 1 checkbox + 1 actions = 6 fixed
  // But wait, ID, Name, SourceType are already rendered without visibleColumns check.
  // And now TaskType is also rendered without check.
  const totalColSpan = 5 + visibleCount; 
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
      <div className="flex justify-end p-2 border-b">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" startIcon={<Settings2 size={14} />}>
              Cột hiển thị
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[180px]">
            <DropdownMenuLabel>Hiển thị các cột</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {columns.map(col => (
              <DropdownMenuCheckboxItem
                key={col.key}
                checked={col.required || visibleColumns[col.key]}
                onCheckedChange={() => !col.required && toggleColumn(col.key)}
                onSelect={(e) => e.preventDefault()}
                disabled={col.required}
              >
                {col.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/50 hover:bg-secondary/50">
            <TableHead className="w-20 px-4 sticky z-20 text-center">
              <div className="flex justify-center items-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={onToggleAll}
                  aria-label="Chọn tất cả"
                />
              </div>
            </TableHead>
            <TableHead className="font-bold whitespace-nowrap min-w-[120px]">ID</TableHead>
            <TableHead className="font-bold py-4 min-w-[200px]">Tên</TableHead>
            <TableHead className="font-bold whitespace-nowrap">Loại nguồn</TableHead>
            <TableHead className="font-bold whitespace-nowrap">Loại</TableHead>
            {visibleColumns.taskSubtype && <TableHead className="font-bold w-48 leading-tight">Kiểu bài</TableHead>}
            {visibleColumns.topic && <TableHead className="font-bold whitespace-nowrap">Chủ đề</TableHead>}
            {visibleColumns.subtopic && <TableHead className="font-bold whitespace-nowrap">Chủ đề phụ</TableHead>}
            {visibleColumns.difficulty && <TableHead className="font-bold whitespace-nowrap">Độ khó</TableHead>}
            {visibleColumns.sourceLabel && <TableHead className="font-bold whitespace-nowrap">Nguồn</TableHead>}
            {visibleColumns.createdAt && <TableHead className="font-bold whitespace-nowrap">Ngày tạo</TableHead>}
            {visibleColumns.deletedAt && <TableHead className="font-bold whitespace-nowrap">Ngày xóa</TableHead>}
            {visibleColumns.deletedBy && <TableHead className="font-bold whitespace-nowrap">Người xóa</TableHead>}
            <TableHead className="sticky right-0 bg-secondary/50 z-20 text-right font-bold pr-6 border-l shadow-[-4px_0_12px_rgba(0,0,0,0.05)] backdrop-blur-sm">
              Thao tác
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={totalColSpan} className="p-0">
                <LoadingBlock
                  size="sm"
                  title="Đang tải..."
                  className="min-h-[200px] py-8"
                />
              </TableCell>
            </TableRow>
          ) : tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={totalColSpan} className="p-0">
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
                <TableCell className="sticky left-0 z-10 px-4 text-center">
                  <div className="flex justify-center items-center">
                    <Checkbox
                      checked={selectedIds.has(task.id)}
                      onCheckedChange={() => onSelectionChange?.(task.id)}
                      aria-label={`Chọn ${displayName(task)}`}
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 group/id">
                    <span className="text-xs truncate max-w-[120px]" title={task.id}>
                      {task.id}
                    </span>
                    <CopyButton 
                      text={task.id} 
                      iconSize={14} 
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div
                    className="font-medium text-foreground max-w-[250px] truncate"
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
                <TableCell className="whitespace-nowrap">
                  <Badge variant="secondary">
                    {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                  </Badge>
                </TableCell>
                {visibleColumns.taskSubtype && (
                  <TableCell className="text-sm text-muted-foreground w-48 leading-relaxed">
                    {getSubtypeLabel(task.taskSubtype)}
                  </TableCell>
                )}
                {visibleColumns.topic && (
                  <TableCell className="text-sm max-w-[140px] truncate" title={task.topic}>
                    {task.topic || "—"}
                  </TableCell>
                )}
                {visibleColumns.subtopic && (
                  <TableCell className="text-sm text-muted-foreground max-w-[120px] truncate">
                    {task.subtopic || "—"}
                  </TableCell>
                )}
                {visibleColumns.difficulty && (
                  <TableCell className="whitespace-nowrap">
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
                )}
                {visibleColumns.sourceLabel && (
                  <TableCell className="text-sm text-muted-foreground max-w-[100px] truncate">
                    {task.sourceLabel || "—"}
                  </TableCell>
                )}
                {visibleColumns.createdAt && (
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {task.createdAt
                      ? format(new Date(task.createdAt), "HH:mm • dd/MM/yyyy")
                      : "—"}
                  </TableCell>
                )}
                {visibleColumns.deletedAt && (
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                    {task.deletedAt
                      ? format(new Date(task.deletedAt), "HH:mm • dd/MM/yyyy")
                      : "—"}
                  </TableCell>
                )}
                {visibleColumns.deletedBy && (
                  <TableCell className="text-muted-foreground text-xs">
                    {task.deletedBy ?? "—"}
                  </TableCell>
                )}
                <TableCell className="sticky right-0 bg-background/95 backdrop-blur-sm z-10 text-right pr-6 border-l shadow-[-4px_0_12px_rgba(0,0,0,0.05)] group-hover:bg-accent/50 transition-colors">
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
