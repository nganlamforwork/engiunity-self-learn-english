"use client";

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Archive, PlayCircle, RefreshCw, Search } from 'lucide-react';
import React, { useState } from 'react';

import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, List } from 'lucide-react';

import { CloneSessionDialog } from '@/components/pages/learning/speaking/CloneSessionDialog';
import { CreateSessionDialog } from '@/components/pages/learning/speaking/CreateSessionDialog';
import { EditSessionDialog } from '@/components/pages/learning/speaking/EditSessionDialog';
import { SimulationSessionCard } from '@/components/pages/learning/speaking/SimulationSessionCard';
import { SimulationSessionFilters } from '@/components/pages/learning/speaking/SimulationSessionFilters';
import { SimulationSessionTableView } from '@/components/pages/learning/speaking/SimulationSessionTableView';
import { SessionPagination } from '@/components/shared/SessionPagination';
import { useSimulationSessions } from '@/hooks/features/use-speaking-sessions';
import { SessionStatus, SpeakingSimulationSession, SpeakingSimulationSessionFilter } from '@/types/speaking-simulation';

type ViewMode = 'grid' | 'list';
type TabMode = 'active' | 'archived';

export const SimulationSessionList: React.FC = () => {
  const [filters, setFilters] = useState<SpeakingSimulationSessionFilter>({});
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentTab, setCurrentTab] = useState<TabMode>('active');
  const [page, setPage] = useState(0);
  const pageSize = 12;

  // Clone Session State
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [selectedSessionForClone, setSelectedSessionForClone] = useState<SpeakingSimulationSession | null>(null);

  // Edit Session State
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedSessionForEdit, setSelectedSessionForEdit] = useState<SpeakingSimulationSession | null>(null);

  const handleClone = (session: SpeakingSimulationSession) => {
    setSelectedSessionForClone(session);
    setCloneDialogOpen(true);
  };

  const handleEdit = (session: SpeakingSimulationSession) => {
    setSelectedSessionForEdit(session);
    setEditDialogOpen(true);
  };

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
  } = useSimulationSessions(effectiveFilters, page, pageSize);

  const sessions = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const handleTabChange = (value: string) => {
    setCurrentTab(value as TabMode);
    setFilters({}); // Clear filters when changing tabs
    setPage(0);
  };

  const handleFilterChange = (newFilters: SpeakingSimulationSessionFilter) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page on filter change
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Speaking Simulation Sessions"
        description="Danh sách các phiên luyện tập IELTS Speaking"
        backHref="/learning/speaking"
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
        <SimulationSessionFilters filters={filters} onFilterChange={handleFilterChange} />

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
                  <SimulationSessionCard 
                    key={session.id} 
                    session={session} 
                    onClone={() => handleClone(session)}
                    onEdit={() => handleEdit(session)}
                  />
                ))}
              </div>
            ) : (
              <SimulationSessionTableView 
                sessions={sessions} 
                onClone={handleClone}
                onEdit={handleEdit}
              />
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

      <CloneSessionDialog 
        session={selectedSessionForClone}
        open={cloneDialogOpen}
        onOpenChange={setCloneDialogOpen}
      />

      <EditSessionDialog 
        session={selectedSessionForEdit}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />
    </div>
  );
};
