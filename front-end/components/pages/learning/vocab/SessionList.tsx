"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { vocabService } from '@/lib/services/vocab-service';
import { VocabSessionResponse, VocabSessionFilter, SessionStatus } from '@/types/vocab';
import { SessionCard } from './SessionCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, RefreshCw, Archive, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

import { PageHeader } from '@/components/ui/page-header';

import { SessionFilters } from './SessionFilters';
import { SessionTableView } from './SessionTableView';
import { SessionPagination } from './SessionPagination';
import { EmptyState } from '@/components/ui/empty-state';
import { LayoutGrid, List } from 'lucide-react';

import { CreateSessionDialog } from './CreateSessionDialog';
import { useVocabSessions } from '@/hooks/features/use-vocab-sessions';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type ViewMode = 'grid' | 'list';
type TabMode = 'active' | 'archived';

export const SessionList: React.FC = () => {
  const [filters, setFilters] = useState<VocabSessionFilter>({});
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentTab, setCurrentTab] = useState<TabMode>('active');
  const [page, setPage] = useState(0);
  const pageSize = 12;

  // Compute effective filters based on current tab
  const effectiveFilters = {
    ...filters,
    status: currentTab === 'archived' ? SessionStatus.ARCHIVED : filters.status
  };

  const { 
    data, 
    isLoading, 
    isFetching,
    refetch 
  } = useVocabSessions(effectiveFilters, page, pageSize);

  const sessions = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const handleTabChange = (value: string) => {
    setCurrentTab(value as TabMode);
    setFilters({}); // Clear filters when changing tabs for clean view
    setPage(0);
  };

  const handleFilterChange = (newFilters: VocabSessionFilter) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page on filter change
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="CAM Method Sessions"
        description="Danh sách các phiên học"
        backHref="/learning/vocabulary/cam-method"
      />

      <div className="space-y-6">
        {/* Top Header Row: Tabs & General Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Tabs value={currentTab} onValueChange={handleTabChange}>
            <TabsList>
              <TabsTrigger 
                value="active" 
                className="gap-2 flex-1 sm:flex-none"
              >
                <PlayCircle size={16} />
                Đang học
              </TabsTrigger>
              <TabsTrigger 
                value="archived" 
                className="gap-2 flex-1 sm:flex-none"
              >
                <Archive size={16} />
                Lưu trữ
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
              
              <CreateSessionDialog />
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="py-2">
          <SessionFilters filters={filters} onFilterChange={handleFilterChange} />
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[280px] w-full rounded-2xl" />
            ))}
          </div>
        ) : sessions.length > 0 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {viewMode === 'grid' ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 sm:grid-cols-1">
                {sessions.map((session) => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            ) : (
              <SessionTableView sessions={sessions} />
            )}

            <SessionPagination 
              currentPage={page} 
              totalPages={totalPages} 
              onPageChange={handlePageChange} 
            />
          </div>
        ) : (
          <EmptyState 
            icon={Search}
            title={
              currentTab === 'archived' 
                ? "Không có phiên học nào được lưu trữ" 
                : "Không tìm thấy phiên học"
            }
            description={
              Object.keys(filters).length > 0 
                ? "Hãy thử điều chỉnh bộ lọc để tìm thấy nội dung mong muốn." 
                : currentTab === 'archived'
                  ? "Dọn dẹp không gian học tập bằng cách lưu trữ các bài học đã hoàn thành hoặc ít sử dụng."
                  : "Bạn chưa có phiên học nào. Hãy bắt đầu hành trình học tập bằng cách tạo mới."
            }
          />
        )}
      </div>
    </div>
  );
};
