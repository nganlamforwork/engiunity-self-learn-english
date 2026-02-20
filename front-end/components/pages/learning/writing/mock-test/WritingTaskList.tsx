"use client";

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { BookOpen, LayoutGrid, Library, List, RefreshCw, User } from 'lucide-react';
import React, { useState } from 'react';

import { SessionPagination } from '@/components/shared/SessionPagination';
import { EmptyState } from '@/components/ui/empty-state';
import { useWritingTask, useWritingTasks } from '@/hooks/features/use-writing-tasks';
import { WritingTaskFilter } from '@/types/writing';
import { useSearchParams } from 'next/navigation';
import { CreateWritingTaskDialog } from './CreateWritingTaskDialog';
import { TaskPreviewDialog } from './TaskPreviewDialog';
import { WritingTaskCard } from './WritingTaskCard';
import { WritingTaskFilters } from './WritingTaskFilters';
import { WritingTaskTableView } from './WritingTaskTableView';

type ViewMode = 'grid' | 'list';

export const WritingTaskList: React.FC = () => {
  const searchParams = useSearchParams();
  const previewTaskId = searchParams.get('previewTaskId');
  
  const [filters, setFilters] = useState<WritingTaskFilter>({});
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentTab, setCurrentTab] = useState('all');
  const [page, setPage] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  
  const pageSize = 12;

  const { 
    data, 
    isLoading, 
    isFetching,
    refetch 
  } = useWritingTasks({ ...filters, page, size: pageSize });

  const { data: autoPreviewTask } = useWritingTask(previewTaskId);

  const tasks = data?.content || [];
  const totalPages = data?.totalPages || 0;
  
  React.useEffect(() => {
    if (tasks.length > 0) {
      console.log("Fetched tasks with attempt metadata:", tasks.map(t => ({ id: t.id, attemptCount: t.attemptCount })));
    }
  }, [tasks]);

  // Handle automatic preview discovery
  React.useEffect(() => {
    if (autoPreviewTask && previewTaskId) {
      setShowPreview(true);
    }
  }, [autoPreviewTask, previewTaskId]);

  const handleFilterChange = (newFilters: WritingTaskFilter) => {
    setFilters(prev => ({
      ...newFilters,
      sources: currentTab === 'personal' ? ['USER', 'AI'] : undefined
    }));
    setPage(0);
  };

  const handleTabChange = (value: string) => {
    setCurrentTab(value);
    setFilters(prev => ({
      ...prev,
      sources: value === 'personal' ? ['USER', 'AI'] : undefined
    }));
    setPage(0);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Top Header Row: Source Tabs & View Mode & Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full sm:w-auto">
          <TabsList>
            <TabsTrigger 
              value="all" 
              startIcon={<Library size={16} />}
            >
              Tất cả
            </TabsTrigger>
            <TabsTrigger 
              value="personal" 
              startIcon={<User size={16} />}
            >
              Của tôi
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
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

          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 rounded-xl bg-background hover:bg-secondary/50" 
              onClick={() => refetch()} 
              title="Làm mới"
            >
              <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
            </Button>
            
            <CreateWritingTaskDialog />
          </div>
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

      {autoPreviewTask && (
        <TaskPreviewDialog 
          task={autoPreviewTask}
          open={showPreview}
          onOpenChange={setShowPreview}
        />
      )}
    </div>
  );
};
