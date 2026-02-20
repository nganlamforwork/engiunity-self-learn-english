"use client";

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { BookOpen, LayoutGrid, List, Plus, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';

import { SessionPagination } from '@/components/shared/SessionPagination';
import { EmptyState } from '@/components/ui/empty-state';
import { useWritingTasks } from '@/hooks/features/use-writing-tasks';
import { WritingTaskFilter } from '@/types/writing';
import { CreateWritingTaskDialog } from './CreateWritingTaskDialog';
import { WritingTaskCard } from './WritingTaskCard';
import { WritingTaskFilters } from './WritingTaskFilters';
import { WritingTaskTableView } from './WritingTaskTableView';

type ViewMode = 'grid' | 'list';

export const WritingTaskList: React.FC = () => {
  const [filters, setFilters] = useState<WritingTaskFilter>({});
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(0);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const pageSize = 12;

  const { 
    data, 
    isLoading, 
    isFetching,
    refetch 
  } = useWritingTasks({ ...filters, page, size: pageSize });

  const tasks = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const handleFilterChange = (newFilters: WritingTaskFilter) => {
    setFilters(newFilters);
    setPage(0);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Top Header Row: View Mode & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-secondary/30 dark:bg-black/20 p-1 rounded-xl border border-border/40 shadow-sm">
          <Button
            variant={viewMode === 'grid' ? "secondary" : "ghost"}
            size="icon"
            className={cn("h-8 w-8 rounded-lg transition-all", viewMode === 'grid' && "shadow-xs border border-border/50 bg-white dark:bg-zinc-800")}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={18} />
          </Button>
          <Button
            variant={viewMode === 'list' ? "secondary" : "ghost"}
            size="icon"
            className={cn("h-8 w-8 rounded-lg transition-all", viewMode === 'list' && "shadow-xs border border-border/50 bg-white dark:bg-zinc-800")}
            onClick={() => setViewMode('list')}
          >
            <List size={18} />
          </Button>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 rounded-xl bg-background hover:bg-secondary/50" 
            onClick={() => refetch()} 
            title="Làm mới"
          >
            <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
          </Button>
          
          <Button 
            className="rounded-xl px-4 gap-2 font-bold shadow-lg shadow-primary/20"
            onClick={() => setOpenCreateDialog(true)}
          >
            <Plus size={18} />
            Tạo đề riêng
          </Button>
        </div>
      </div>

      {/* Filters Row */}
      <WritingTaskFilters filters={filters} onFilterChange={handleFilterChange} />

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[320px] w-full rounded-2xl" />
          ))}
        </div>
      ) : tasks.length > 0 ? (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {viewMode === 'grid' ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tasks.map((task) => (
                <WritingTaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <WritingTaskTableView tasks={tasks} />
          )}

          <SessionPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Không tìm thấy đề bài nào"
          description={
            Object.keys(filters).length > 0
              ? "Hãy thử điều chỉnh bộ lọc để tìm thấy nội dung mong muốn."
              : "Hiện chưa có đề bài nào công khai. Hãy quay lại sau nhé!"
          }
        />
      )}

      <CreateWritingTaskDialog 
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />
    </div>
  );
};
