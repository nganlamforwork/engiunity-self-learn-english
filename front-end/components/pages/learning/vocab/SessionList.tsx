"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { vocabService } from '@/lib/services/vocab-service';
import { VocabSessionResponse, VocabSessionFilter } from '@/types/vocab';
import { SessionCard } from './SessionCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

import { PageHeader } from '@/components/ui/page-header';

import { SessionFilters } from './SessionFilters';
import { SessionTableView } from './SessionTableView';
import { SessionPagination } from './SessionPagination';
import { EmptyState } from '@/components/ui/empty-state';
import { LayoutGrid, List } from 'lucide-react';

type ViewMode = 'grid' | 'list';

export const SessionList: React.FC = () => {
  const [sessions, setSessions] = useState<VocabSessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<VocabSessionFilter>({});
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 12;
  
  const fetchSessions = useCallback(async (isRefresh = false) => {
    try {
      setLoading(true);
      const response = await vocabService.searchSessions(filters, isRefresh ? 0 : page, pageSize);
      setSessions(response.content);
      setTotalPages(response.totalPages);
      if (isRefresh) setPage(0);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
      toast.error('Không thể tải danh sách phiên học');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleFilterChange = (newFilters: VocabSessionFilter) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page on filter change
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="CAM Method Sessions"
        description="Danh sách các phiên học"
        backHref="/learning/vocabulary/cam-method"
      />

      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 py-2">
          <div className="flex-1">
            <SessionFilters filters={filters} onFilterChange={handleFilterChange} />
          </div>
          
          <div className="flex items-center gap-3 self-end lg:self-auto">
            {/* View Toggle */}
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

            <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl bg-background hover:bg-secondary/50" onClick={() => fetchSessions(true)} title="Làm mới">
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </Button>
            
            <Button  startIcon={<Plus size={18} strokeWidth={3}/>}>
              Tạo phiên mới
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(pageSize)].map((_, i) => (
              <Skeleton key={i} className="h-[280px] w-full rounded-2xl" />
            ))}
          </div>
        ) : sessions.length > 0 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {viewMode === 'grid' ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
              onPageChange={setPage} 
            />
          </div>
        ) : (
          <EmptyState 
            icon={Search}
            title="Không tìm thấy phiên học"
            description={Object.keys(filters).length > 0 
              ? "Hãy thử điều chỉnh bộ lọc để tìm thấy nội dung mong muốn." 
              : "Bạn chưa có phiên học nào. Hãy bắt đầu hành trình học tập bằng cách tạo mới."}
            actionLabel={Object.keys(filters).length === 0 ? "Bắt đầu ngay" : undefined}
            onAction={() => {}}
          />
        )}
      </div>
    </div>
  );
};
