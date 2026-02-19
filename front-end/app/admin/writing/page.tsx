"use client";

import { AdminWritingTaskDialog } from "@/components/pages/admin/writing/AdminWritingTaskDialog";
import { AdminWritingTaskFilters } from "@/components/pages/admin/writing/AdminWritingTaskFilters";
import { AdminWritingTaskPreviewSheet } from "@/components/pages/admin/writing/AdminWritingTaskPreviewSheet";
import { AdminWritingTaskTable } from "@/components/pages/admin/writing/AdminWritingTaskTable";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "@/constants/admin-writing";
import {
    useAdminWritingTasks,
    useDeleteWritingTask
} from "@/hooks/features/use-admin-writing-tasks";
import { cn } from "@/lib/utils";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";
import type { WritingTaskResponse } from "@/types/writing";
import { Plus, RefreshCw } from "lucide-react";
import { useState } from "react";

export default function AdminWritingPage() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<AdminWritingTaskFilter>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [previewTask, setPreviewTask] = useState<WritingTaskResponse | null>(null);
  const [editTask, setEditTask] = useState<WritingTaskResponse | null>(null);

  const { data, isLoading, refetch } = useAdminWritingTasks({
    page,
    size: PAGE_SIZE,
    sort: "createdAt,desc",
    source: filters.source,
    taskType: filters.taskType,
    searchBody: filters.searchBody,
    search: filters.search,
  });

  const deleteMutation = useDeleteWritingTask();

  const tasks = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleFilterChange = (next: AdminWritingTaskFilter) => {
    setFilters(next);
    setPage(0);
  };

  const handleDelete = async (task: WritingTaskResponse) => {
    await deleteMutation.mutateAsync(task.id);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Quản lý đề thi Writing
          </h2>
          <p className="text-muted-foreground mt-1">
            Xem và quản lý tất cả đề thi (ở tất cả các mode). Lọc theo nguồn và loại đề; bộ lọc xử lý
            ở server.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isLoading}
            startIcon={<RefreshCw size={16} className={cn(isLoading && "animate-spin")} />}
            className="h-10"
          >
            Làm mới
          </Button>
          <Button
            startIcon={<Plus size={16} />}
            className="h-10 bg-primary hover:bg-primary/90 shadow-sm shadow-primary/20"
            onClick={() => {
              setEditTask(null);
              setIsDialogOpen(true);
            }}
          >
            Thêm đề thi
          </Button>
        </div>
      </div>

      <AdminWritingTaskFilters filters={filters} onFilterChange={handleFilterChange} />

      <AdminWritingTaskTable
        tasks={tasks}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        filters={filters}
        onPageChange={setPage}
        onPreview={setPreviewTask}
        onEdit={(task) => {
          setEditTask(task);
          setIsDialogOpen(true);
        }}
        onDelete={handleDelete}
        onAddTask={() => {
          setEditTask(null);
          setIsDialogOpen(true);
        }}
        isDeletePending={deleteMutation.isPending}
      />

      <AdminWritingTaskDialog
        task={editTask}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />

      <AdminWritingTaskPreviewSheet
        task={previewTask}
        open={!!previewTask}
        onOpenChange={(open) => !open && setPreviewTask(null)}
      />
    </div>
  );
}
