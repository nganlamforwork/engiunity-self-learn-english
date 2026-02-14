"use client";

import { ExportWordbookDialog } from '@/components/pages/learning/vocab/ExportWordbookDialog';
import { EditWordDialog } from '@/components/pages/learning/vocab/phases/EditWordDialog';
import { AddWordDialog } from '@/components/pages/learning/vocabulary/wordbook/AddWordDialog';
import { ImportWordbookDialog } from '@/components/pages/learning/vocabulary/wordbook/ImportWordbookDialog';
import { WordbookDialogs } from '@/components/pages/learning/vocabulary/wordbook/WordbookDialogs';
import { WordbookFilters } from '@/components/pages/learning/vocabulary/wordbook/WordbookFilters';
import { WordbookStats } from '@/components/pages/learning/vocabulary/wordbook/WordbookStats';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { useWordbook, useWordbookStats } from '@/hooks/features/use-wordbook';
import { wordbookService } from '@/lib/services/wordbook-service';
import { cn } from '@/lib/utils';
import { VocabWordbook, VocabWordbookFilters, WordEntry } from '@/types/vocab';
import { format } from 'date-fns';
import { BookOpenText, CheckCircle2, Download, Edit3, Eye, History as HistoryIcon, MoreVertical, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { WordTranscription } from '@/components/ui/word-transcription';

export default function WordbookPage() {
  const [filters, setFilters] = useState<VocabWordbookFilters>({
    word: '',
    page: 0,
    size: 15,
    sortBy: 'word',
    sortDir: 'asc'
  });

  const [tempFilters, setTempFilters] = useState<VocabWordbookFilters>(filters);

  // Sync tempFilters when filters change (e.g. on clear)
  useEffect(() => {
    setTempFilters(filters);
  }, [filters]);

  const handleSearch = () => {
    setFilters({ ...tempFilters, page: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };
  
  const { 
    words, 
    totalElements, 
    totalPages,
    isLoading, 
    markAsReviewed,
    deleteWord,
    isDeleting,
    updateWord,
    addWord,
    refetch
  } = useWordbook(filters);

  const { data: globalStats } = useWordbookStats();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailWord, setDetailWord] = useState<VocabWordbook | null>(null);
  const [discoveryWord, setDiscoveryWord] = useState<VocabWordbook | null>(null);
  const [reviewHistoryWord, setReviewHistoryWord] = useState<VocabWordbook | null>(null);
  const [editingWord, setEditingWord] = useState<VocabWordbook | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);

  const setPage = (page: number) => setFilters((prev: VocabWordbookFilters) => ({ ...prev, page }));

  const handleDelete = () => {
    if (deleteId) {
      deleteWord(deleteId);
      setDeleteId(null);
    }
  };

  const handleAddWord = (newWordEntry: WordEntry) => {
    const wordData: Partial<VocabWordbook> = {
      word: newWordEntry.word,
      lexicalData: {
        pos: newWordEntry.pos,
        transliteration: newWordEntry.transliteration,
        defEn: newWordEntry.definition.en,
        defVi: newWordEntry.definition.vi,
        exampleEn: newWordEntry.example.en,
        exampleVi: newWordEntry.example.vi,
      },
      topic: newWordEntry.topic,
      subTopic: newWordEntry.subTopic,
      level: newWordEntry.level
    };
    addWord(wordData);
  };

  const handleBatchImport = async (words: Partial<VocabWordbook>[]) => {
    return await wordbookService.addWordsBatch(words);
  };

  const handleSaveEdit = (updatedWordEntry: WordEntry) => {
    if (editingWord) {
      const updatedData: Partial<VocabWordbook> = {
        word: updatedWordEntry.word,
        lexicalData: {
          pos: updatedWordEntry.pos,
          transliteration: updatedWordEntry.transliteration,
          defEn: updatedWordEntry.definition?.en,
          defVi: updatedWordEntry.definition?.vi,
          exampleEn: updatedWordEntry.example?.en,
          exampleVi: updatedWordEntry.example?.vi,
        },
        topic: updatedWordEntry.topic,
        subTopic: updatedWordEntry.subTopic,
        level: updatedWordEntry.level
      };
      updateWord(editingWord.id, updatedData);
      setEditingWord(null);
    }
  };

  const mapToWordEntry = (word: VocabWordbook): WordEntry => ({
    word: word.word,
    pos: word.lexicalData.pos || '',
    transliteration: word.lexicalData.transliteration || '',
    definition: {
      en: word.lexicalData.defEn || '',
      vi: word.lexicalData.defVi || '',
    },
    example: {
      en: word.lexicalData.exampleEn || '',
      vi: word.lexicalData.exampleVi || '',
    },
    topic: word.topic || '',
    subTopic: word.subTopic || '',
    level: word.level || ''
  });

  const clearFilters = () => {
    const defaultFilters: VocabWordbookFilters = {
      word: '',
      page: 0,
      size: 15,
      sortBy: 'word',
      sortDir: 'asc'
    };
    setFilters(defaultFilters);
    setTempFilters(defaultFilters);
  };

  const hasActiveFilters = useMemo(() => {
    const { page, size, sortBy, sortDir, ...rest } = filters;
    return Object.values(rest).some(v => v !== undefined && v !== '' && v !== 0);
  }, [filters]);

  const hasTempFilters = useMemo(() => {
    const { page, size, sortBy, sortDir, ...rest } = tempFilters;
    return Object.values(rest).some(v => v !== undefined && v !== '' && v !== 0);
  }, [tempFilters]);

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Wordbook"
        description="Lưu trữ và quản lý tất cả từ vựng bạn đã học."
        showBack={false}
        icon={BookOpenText}
      />

      <WordbookStats 
        total={globalStats?.total || 0}
        mastered={globalStats?.mastered || 0}
        unmastered={globalStats?.unmastered || 0}
      />

      {/* Actions Row */}
      <div className="flex items-center justify-end gap-3 px-1">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowExportDialog(true)}
          title="Xuất dữ liệu"
          startIcon={<Download size={16} />}
        >
          Xuất CSV
        </Button>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowImportDialog(true)}
          title="Nhập từ CSV"
          startIcon={<Upload size={16} />}
        >
          Nhập CSV
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => refetch()} 
          title="Làm mới"
          startIcon={<RefreshCw size={16} className={cn("transition-transform duration-500", isLoading ? 'animate-spin' : 'group-hover:rotate-180')} />}
        >
          Làm mới
        </Button>
        <Button 
          startIcon={<Plus size={18} />} 
          onClick={() => setShowAddDialog(true)}
        >
          Thêm từ vựng
        </Button>
      </div>

      <WordbookFilters
        isLoading={isLoading}
        tempFilters={tempFilters}
        setTempFilters={setTempFilters}
        onSearch={handleSearch}
        onClearFilters={clearFilters}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        hasIconActive={hasTempFilters}
        hasClearActive={hasActiveFilters || hasTempFilters}
      />

      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="p-0">
          {!isLoading && words.length === 0 ? (
            <EmptyState
              icon={HistoryIcon}
              title={hasActiveFilters ? "Không tìm thấy từ vựng phù hợp" : "Wordbook trống"}
              description={hasActiveFilters ? "Hãy thử điều chỉnh từ khóa tìm kiếm để thấy kết quả khác." : "Bạn chưa thêm hoặc đồng bộ từ vựng nào vào Wordbook cá nhân."}
              actionLabel={hasActiveFilters ? "Xóa bộ lọc" : "Bắt đầu học ngay"}
              onAction={hasActiveFilters ? clearFilters : () => window.location.href = "/learning/overview"}
              className="border-dashed"
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border overflow-hidden relative">
                <div className="overflow-x-auto">
                  <Table className="min-w-[1200px]">
                    <TableHeader>
                      <TableRow className="bg-secondary/50">
                        <TableHead className="font-bold w-[150px]">Chủ đề</TableHead>
                        <TableHead className="font-bold w-[150px]">Chủ đề phụ</TableHead>
                        <TableHead className="font-bold w-[100px]">Trình độ</TableHead>
                        <TableHead className="font-bold py-4 pl-6 w-[200px]">Từ vựng</TableHead>
                        <TableHead className="font-bold min-w-[500px]">Định nghĩa Vi-En</TableHead>
                        <TableHead className="font-bold w-[150px]">Lần cuối ôn tập</TableHead>
                        <TableHead className="font-bold text-center w-24">Số lần</TableHead>
                        <TableHead className="font-bold text-right pr-6 w-[120px] sticky right-0 backdrop-blur-sm z-10 border-l shadow-xl">Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <TableRow key={i}>
                            <TableCell className="w-[150px]"><Skeleton className="h-5 w-[100px]" /></TableCell>
                            <TableCell className="w-[150px]"><Skeleton className="h-5 w-[100px]" /></TableCell>
                            <TableCell className="w-[100px]"><Skeleton className="h-5 w-12" /></TableCell>
                            <TableCell className="py-4 pl-6 w-[200px]"><Skeleton className="h-5 w-[140px]" /></TableCell>
                            <TableCell className="min-w-[500px]"><Skeleton className="h-5 w-[400px]" /></TableCell>
                            <TableCell className="w-[150px]"><Skeleton className="h-5 w-[120px]" /></TableCell>
                            <TableCell className="text-center w-24"><Skeleton className="h-5 w-8 mx-auto" /></TableCell>
                            <TableCell className="text-right pr-6 w-[120px] sticky right-0 bg-background z-10 border-l shadow-xl"><Skeleton className="h-9 w-20 ml-auto" /></TableCell>
                          </TableRow>
                        ))
                      ) : (
                        words.map((word: VocabWordbook) => (
                          <TableRow key={word.id} className="group hover:bg-muted/30 transition-colors">
                            <TableCell className="w-[150px]">
                              <span className="text-sm font-medium text-foreground/80 line-clamp-1" title={word.topic}>
                                {word.topic || '---'}
                              </span>
                            </TableCell>
                            <TableCell className="w-[150px]">
                              <span className="text-sm text-muted-foreground line-clamp-1" title={word.subTopic}>
                                {word.subTopic || '---'}
                              </span>
                            </TableCell>
                            <TableCell className="w-[100px]">
                              {word.level ? (
                                <CEFRBadge level={word.level} size="sm" />
                              ) : <span className="text-muted-foreground text-xs">---</span>}
                            </TableCell>
                            <TableCell className="py-4 pl-6 w-[200px]">
                              <div className="flex flex-col gap-1">
                                <span className="font-bold text-lg">{word.word}</span>
                                <div className="flex items-center gap-2">
                                  <WordPOSTag pos={word.lexicalData.pos} variant="solid" size="sm" />
                                  <WordTranscription transcription={word.lexicalData.transliteration} />
                                  <TTSButton text={word.word} size={12} />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="min-w-[300px]">
                              <div className="space-y-1.5 font-sans">
                                <p className="text-sm font-bold text-foreground ">
                                  {word.lexicalData.defVi || '---'}
                                </p>
                                <p className="text-xs text-muted-foreground font-medium italic">
                                  {word.lexicalData.defEn || '---'}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm w-[150px]">
                              {word.masteryStats.lastReviewedAt ? (
                                <span className="text-sm font-medium whitespace-nowrap">
                                  {format(word.masteryStats.lastReviewedAt, 'dd/MM/yyyy • HH:mm')}
                                </span>
                              ) : (
                                <span className="text-muted-foreground italic text-xs">Chưa từng</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center w-24">
                              <Badge variant="brandPrimary" mode="subtle" className="font-bold">
                                {word.masteryStats.reviewCount}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6 sticky right-0 bg-background group-hover:bg-muted/30 transition-colors z-10 border-l shadow-[-4px_0_12px_rgba(0,0,0,0.05)]">
                              <div className="flex items-center justify-end gap-2">
                                <Button 
                                  variant="success" 
                                  mode="subtle"
                                  size="icon"
                                  title="Đánh dấu đã ôn tập"
                                  onClick={() => markAsReviewed(word.id)}
                                  className="h-8 w-8"
                                ><CheckCircle2 size={14} />
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreVertical size={16} />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuItem 
                                      onClick={() => setDetailWord(word)}
                                    >
                                      <Eye size={14} />
                                      Chi tiết từ vựng
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => setEditingWord(word)}
                                    >
                                      <Edit3 size={14} />
                                      Chỉnh sửa
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => setDiscoveryWord(word)}
                                    >
                                      <BookOpenText size={14} />
                                      Nguồn gốc từ vựng
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => setReviewHistoryWord(word)}
                                    >
                                      <HistoryIcon size={14} />
                                      Lịch sử ôn tập
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      className="gap-2 cursor-pointer text-destructive font-medium"
                                      onClick={() => setDeleteId(word.id)}
                                    >
                                      <Trash2 size={14} />
                                      Xóa khỏi Wordbook
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <Pagination 
                currentPage={filters.page || 0} 
                totalPages={totalPages} 
                onPageChange={setPage}
                className="mt-4"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <WordbookDialogs
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        handleDelete={handleDelete}
        isDeleting={isDeleting}
        detailWord={detailWord}
        setDetailWord={setDetailWord}
        discoveryWord={discoveryWord}
        setDiscoveryWord={setDiscoveryWord}
        reviewHistoryWord={reviewHistoryWord}
        setReviewHistoryWord={setReviewHistoryWord}
      />

      {/* Edit Dialog */}
      {editingWord && (
        <EditWordDialog
          open={!!editingWord}
          onOpenChange={(open) => !open && setEditingWord(null)}
          word={mapToWordEntry(editingWord)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Export Dialog */}
      <ExportWordbookDialog 
        open={showExportDialog} 
        onOpenChange={setShowExportDialog} 
      />
      {/* Add Word Dialog */}
      <AddWordDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSave={handleAddWord}
      />
      {/* Import Word Dialog */}
      <ImportWordbookDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onBatchSubmit={handleBatchImport}
        onSuccess={(result) => {
          refetch();
          if (result.skippedCount > 0) {
            toast.success(`Đã nhập ${result.successCount} từ. Đã bỏ qua ${result.skippedCount} từ đã tồn tại.`);
          } else {
            toast.success(`Đã nhập thành công ${result.successCount} từ!`);
          }
        }}
      />
    </div>
  );
}
