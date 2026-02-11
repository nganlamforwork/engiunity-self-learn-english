"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { vocabService } from '@/lib/services/vocab-service';
import { VocabSessionResponse, VocabSessionFilter } from '@/types/vocab';
import { SessionCard } from './SessionCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Book, RefreshCw, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { PageHeader } from '@/components/ui/page-header';

export const SessionList: React.FC = () => {
  const [sessions, setSessions] = useState<VocabSessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      const filter: VocabSessionFilter = searchTerm ? { topic: searchTerm } : {};
      const response = await vocabService.searchSessions(filter, 0, 12);
      setSessions(response.content);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
      toast.error('Không thể tải danh sách phiên học');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return (
    <div className="space-y-10">
      <PageHeader
        title="CAM Method Sessions"
        description="Danh sách các phiên học"
        backHref="/learning/vocabulary/cam-method"
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo chủ đề..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl" onClick={() => fetchSessions()} title="Làm mới">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </Button>
        </div>
        
        <Button startIcon={<Plus size={16}/>}>Học mới</Button>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-[280px] w-full rounded-xl" />
          ))}
        </div>
      ) : sessions.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <Search className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">Chưa có phiên học nào</h3>
          <p className="mb-6 text-sm text-muted-foreground">
            {searchTerm ? 'Không tìm thấy kết quả phù hợp.' : 'Hãy bắt đầu hành trình học tập bằng cách tạo mới.'}
          </p>
          <Button>Bắt đầu ngay</Button>
        </div>
      )}
    </div>
  );
};
