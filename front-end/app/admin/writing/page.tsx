"use client";

import { Button } from "@/components/ui/button";
import {
  useAdminWritingTasks,
  useCreateWritingTask,
  useDeleteWritingTask,
  useUpdateWritingTaskMetadata,
} from "@/hooks/features/use-admin-writing-tasks";
import { cn } from "@/lib/utils";
import type { WritingTaskResponse } from "@/types/writing";
import { Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { AdminWritingTaskCreateDialog } from "@/components/pages/admin/writing/AdminWritingTaskCreateDialog";
import { AdminWritingTaskEditDialog } from "@/components/pages/admin/writing/AdminWritingTaskEditDialog";
import { AdminWritingTaskFilters } from "@/components/pages/admin/writing/AdminWritingTaskFilters";
import { AdminWritingTaskPreviewSheet } from "@/components/pages/admin/writing/AdminWritingTaskPreviewSheet";
import { AdminWritingTaskTable } from "@/components/pages/admin/writing/AdminWritingTaskTable";
import { PAGE_SIZE } from "@/constants/admin-writing";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";

export default function AdminWritingPage() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<AdminWritingTaskFilter>({});
  const [createOpen, setCreateOpen] = useState(false);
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

  const createMutation = useCreateWritingTask();
  const updateMutation = useUpdateWritingTaskMetadata();
  const deleteMutation = useDeleteWritingTask();

  const tasks = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleFilterChange = (next: AdminWritingTaskFilter) => {
    setFilters(next);
    setPage(0);
  };

  const handleCreateSubmit = async (payload: Parameters<typeof createMutation.mutateAsync>[0]) => {
    await createMutation.mutateAsync(payload);
  };

  const handleUpdateSubmit = async (
    id: string,
    body: Parameters<typeof updateMutation.mutateAsync>[0]["body"]
  ) => {
    await updateMutation.mutateAsync({ id, body });
    setEditTask(null);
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
              setCreateOpen(true);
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
        onEdit={setEditTask}
        onDelete={handleDelete}
        onAddTask={() => setCreateOpen(true)}
        isDeletePending={deleteMutation.isPending}
      />

      <AdminWritingTaskCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateSubmit}
        isPending={createMutation.isPending}
      />

      <AdminWritingTaskPreviewSheet
        task={previewTask}
        open={!!previewTask}
        onOpenChange={(open) => !open && setPreviewTask(null)}
      />

      <AdminWritingTaskEditDialog
        task={editTask}
        open={!!editTask}
        onOpenChange={(open) => !open && setEditTask(null)}
        onSubmit={handleUpdateSubmit}
        isPending={updateMutation.isPending}
      />
    </div>
  );
}
