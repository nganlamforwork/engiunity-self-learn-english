"use client";

import { AdminWritingTaskDialog } from "@/components/pages/admin/writing/AdminWritingTaskDialog";
import { AdminWritingTaskFilters } from "@/components/pages/admin/writing/AdminWritingTaskFilters";
import { AdminWritingTaskPreviewSheet } from "@/components/pages/admin/writing/AdminWritingTaskPreviewSheet";
import { AdminWritingTaskTable } from "@/components/pages/admin/writing/AdminWritingTaskTable";
import { ImportAdminWritingCSVDialog } from "@/components/pages/admin/writing/ImportAdminWritingCSVDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BatchActionBar } from "@/components/ui/batch-action-bar";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  TableContainer,
} from "@/components/ui/table";
import { PAGE_SIZE } from "@/constants/admin-writing";
import {
  useAdminWritingTasks,
  useBatchDeleteWritingTasks,
  useDeleteWritingTask
} from "@/hooks/features/use-admin-writing-tasks";
import { cn } from "@/lib/utils";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";
import type { WritingTaskResponse } from "@/types/writing";
import { Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminWritingPage() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<AdminWritingTaskFilter>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCSVDialogOpen, setIsCSVDialogOpen] = useState(false);
  const [previewTask, setPreviewTask] = useState<WritingTaskResponse | null>(null);
  const [editTask, setEditTask] = useState<WritingTaskResponse | null>(null);
  
  // Selection & Batch state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [isBatchDeleteDialogOpen, setIsBatchDeleteDialogOpen] = useState(false);

  const { data, isLoading, refetch } = useAdminWritingTasks({
    page,
    size: PAGE_SIZE,
    sort: "createdAt,desc",
    source: filters.source,
    taskType: filters.taskType,
    taskSubtype: filters.taskSubtype,
    difficulty: filters.difficulty,
    searchBody: filters.searchBody,
    search: filters.search,
    includeDeleted: filters.includeDeleted,
  });

  const deleteMutation = useDeleteWritingTask();
  const batchDeleteMutation = useBatchDeleteWritingTasks();

  const tasks = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  // Clear selection on page/filter change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [page, filters]);

  const toggleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const isAllSelected = tasks.length > 0 && tasks.every((t) => selectedIds.has(t.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      const next = new Set(selectedIds);
      tasks.forEach((t) => next.delete(t.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      tasks.forEach((t) => next.add(t.id));
      setSelectedIds(next);
    }
  };

  const handleBatchDelete = async () => {
    const ids = Array.from(selectedIds);
    setIsBatchDeleteDialogOpen(false);
    setIsBatchProcessing(true);
    setBatchProgress(0);

    const batchSize = 5;
    const total = ids.length;
    let processed = 0;

    try {
      for (let i = 0; i < total; i += batchSize) {
        const batch = ids.slice(i, i + batchSize);
        await batchDeleteMutation.mutateAsync(batch);
        processed += batch.length;
        setBatchProgress(Math.round((processed / total) * 100));
        if (processed < total) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
      setSelectedIds(new Set());
      refetch();
    } catch (error) {
      // toast already handled by hook
    } finally {
      setIsBatchProcessing(false);
      setBatchProgress(0);
    }
  };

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
            variant="secondary"
            startIcon={<Upload size={16} />}
            onClick={() => setIsCSVDialogOpen(true)}
          >
            Import CSV
          </Button>
          <Button
            startIcon={<Plus size={16} />}
            onClick={() => {
              setEditTask(null);
              setIsDialogOpen(true);
            }}
          >
            Thêm đề thi
          </Button>
        </div>
      </div>

      <AdminWritingTaskFilters 
        filters={filters} 
        onFilterChange={handleFilterChange} 
      />

      <TableContainer>
        <BatchActionBar
          selectedCount={selectedIds.size}
          onClearSelection={() => setSelectedIds(new Set())}
          isProcessing={isBatchProcessing}
          progress={batchProgress}
          itemName="đề thi"
          actions={[
            {
              label: `Xóa ${selectedIds.size} đề thi`,
              onClick: () => setIsBatchDeleteDialogOpen(true),
              variant: "destructive",
              icon: <Trash2 size={14} />,
            },
          ]}
        />
        <AdminWritingTaskTable
          tasks={tasks}
          isLoading={isLoading}
          filters={filters}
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
          selectedIds={selectedIds}
          onSelectionChange={toggleSelectRow}
          onToggleAll={toggleSelectAll}
          isAllSelected={isAllSelected}
        />
      </TableContainer>

      {totalPages > 0 && (
        <div className="mt-4">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <AlertDialog open={isBatchDeleteDialogOpen} onOpenChange={setIsBatchDeleteDialogOpen}>
        <AlertDialogContent variant="error">
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa hàng loạt?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn đã chọn {selectedIds.size} đề thi để xóa. Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="destructive" onClick={handleBatchDelete}>
                Xác nhận xóa
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AdminWritingTaskDialog
        task={editTask}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />

      <ImportAdminWritingCSVDialog
        open={isCSVDialogOpen}
        onOpenChange={setIsCSVDialogOpen}
        onSuccess={() => refetch()}
      />

      <AdminWritingTaskPreviewSheet
        task={previewTask}
        open={!!previewTask}
        onOpenChange={(open) => !open && setPreviewTask(null)}
      />
    </div>
  );
}
