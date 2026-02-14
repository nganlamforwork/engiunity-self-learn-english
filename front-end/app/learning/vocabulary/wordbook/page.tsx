"use client";

import { ExportWordbookDialog } from '@/components/pages/learning/vocab/ExportWordbookDialog';
import { EditWordDialog } from '@/components/pages/learning/vocab/phases/EditWordDialog';
import { WordbookStats } from '@/components/pages/learning/vocabulary/wordbook/WordbookStats';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { useWordbook, useWordbookStats } from '@/hooks/features/use-wordbook';
import { CEFR_LEVEL_LIST } from '@/lib/constants/vocab';
import { cn, toSentenceCase } from '@/lib/utils';
import { VocabWordbook, VocabWordbookFilters, WordEntry } from '@/types/vocab';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpenText, CheckCircle2, ChevronDown, ChevronUp, Download, Edit3, Eye, Filter, History as HistoryIcon, MoreVertical, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DateRange } from "react-day-picker";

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

  const setPage = (page: number) => setFilters((prev: VocabWordbookFilters) => ({ ...prev, page }));

  const handleDelete = () => {
    if (deleteId) {
      deleteWord(deleteId);
      setDeleteId(null);
    }
  };

  const handleSaveEdit = (updatedWordEntry: WordEntry) => {
    if (editingWord) {
      const updatedData: Partial<VocabWordbook> = {
        word: updatedWordEntry.word,
        lexicalData: {
          pos: updatedWordEntry.pos,
          transliteration: updatedWordEntry.transliteration,
          defEn: updatedWordEntry.definition.en,
          defVi: updatedWordEntry.definition.vi,
          exampleEn: updatedWordEntry.example.en,
          exampleVi: updatedWordEntry.example.vi,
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

      {/* Filters & Actions Section */}
      <div className="space-y-4">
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
          >
            Thêm từ vựng
          </Button>
        </div>

        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 py-2">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 flex-1 min-w-0">
            {/* Main Search */}
            <div className="relative flex-[2] min-w-[200px] group">
              <Input 
                placeholder="Từ vựng..."
                startIcon={<Search size={18} className="text-muted-foreground group-focus-within:text-primary transition-colors" />}
                value={tempFilters.word || ''}
                onChange={(e) => setTempFilters(prev => ({ ...prev, word: e.target.value }))}
                onKeyDown={handleKeyDown}
                className="w-full bg-background border-muted-foreground/20"
              />
            </div>

            {/* Level Select */}
            <Select 
              value={tempFilters.level || 'all'} 
              onValueChange={(v) => setTempFilters(prev => ({ ...prev, level: v === 'all' ? undefined : v }))}
            >
              <SelectTrigger className="w-full md:w-[140px] bg-background border-muted-foreground/20 shrink-0">
                <SelectValue placeholder="Trình độ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi trình độ</SelectItem>
                {CEFR_LEVEL_LIST.map((level) => (
                  <SelectItem key={level.code} value={level.code}>{level.full}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Topic Input */}
            <div className="relative flex-1 min-w-[120px]">
              <Input 
                placeholder="Chủ đề..."
                value={tempFilters.topic || ''}
                onChange={(e) => setTempFilters(prev => ({ ...prev, topic: e.target.value }))}
                onKeyDown={handleKeyDown}
                className="w-full bg-background border-muted-foreground/20"
              />
            </div>

            {/* Subtopic Input */}
            <div className="relative flex-1 min-w-[120px]">
              <Input 
                placeholder="Chủ đề phụ..."
                value={tempFilters.subTopic || ''}
                onChange={(e) => setTempFilters(prev => ({ ...prev, subTopic: e.target.value }))}
                onKeyDown={handleKeyDown}
                className="w-full bg-background border-muted-foreground/20"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <AnimatePresence>
                {hasTempFilters && (
                  <motion.div
                    key="search-btn"
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: 20 }}
                  >
                    <Button 
                      variant="success"
                      size="icon"
                      mode="subtle"
                      onClick={handleSearch}
                      title="Gửi bộ lọc"
                      className="h-10 w-10 shrink-0 shadow-sm"
                    >
                      <Search size={18} />
                    </Button>
                  </motion.div>
                )}

                {(hasActiveFilters || hasTempFilters) && (
                  <motion.div
                    key="clear-btn"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Button 
                      variant="destructive" 
                      mode="subtle" 
                      size="icon"
                      onClick={clearFilters}
                      title="Xóa tất cả bộ lọc"
                      className="h-10 w-10 shrink-0"
                    >
                      <X size={18} />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button 
                variant={showFilters ? "secondary" : "outline"}
                startIcon={<Filter size={16} />}
                onClick={() => setShowFilters(!showFilters)}
                className="shrink-0"
                title="Bộ lọc bổ sung"
              >
                {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </Button>
            </div>
          </div>
        </div>

        {/* Advanced Filters Panel - Simplified */}
        {showFilters && (
          <Card className="border border-muted/30 bg-secondary/10 overflow-hidden animate-in slide-in-from-top-4 duration-300">
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* POS Filter */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Loại từ (POS)</Label>
                <Select 
                  value={tempFilters.pos || 'all'} 
                  onValueChange={(v) => setTempFilters(prev => ({ ...prev, pos: v === 'all' ? undefined : v }))}
                >
                  <SelectTrigger className="bg-background border-muted-foreground/20">
                    <SelectValue placeholder="Tất cả" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="noun">Danh từ (Noun)</SelectItem>
                    <SelectItem value="verb">Động từ (Verb)</SelectItem>
                    <SelectItem value="adj">Tính từ (Adj)</SelectItem>
                    <SelectItem value="adv">Trạng từ (Adv)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Review Count Filter */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-sm text-muted-foreground">Số lần ôn tập</Label>
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {tempFilters.reviewCountMin || 0} - {tempFilters.reviewCountMax || 100}+
                  </span>
                </div>
                <div className="px-1 pt-1">
                  <Slider 
                    defaultValue={[tempFilters.reviewCountMin || 0, tempFilters.reviewCountMax || 100]} 
                    max={100} 
                    step={1} 
                    onValueChange={([min, max]) => setTempFilters(prev => ({ ...prev, reviewCountMin: min, reviewCountMax: max }))}
                  />
                </div>
              </div>

              {/* Date Filters Group */}
              <div className="space-y-2">
                 <Label className="text-sm text-muted-foreground">Thời gian</Label>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <DatePickerWithRange 
                      placeholder="Ngày thêm vào"
                      date={tempFilters.addedStart && tempFilters.addedEnd ? { from: new Date(tempFilters.addedStart), to: new Date(tempFilters.addedEnd) } : undefined}
                      setDate={(range: DateRange | undefined) => setTempFilters(prev => ({ 
                        ...prev, 
                        addedStart: range?.from?.getTime(), 
                        addedEnd: range?.to?.getTime()
                      }))}
                      className="w-full"
                    />
                    <DatePickerWithRange 
                      placeholder="Ngày ôn tập cuối"
                      date={tempFilters.lastReviewedStart && tempFilters.lastReviewedEnd ? { from: new Date(tempFilters.lastReviewedStart), to: new Date(tempFilters.lastReviewedEnd) } : undefined}
                      setDate={(range: DateRange | undefined) => setTempFilters(prev => ({ 
                        ...prev, 
                        lastReviewedStart: range?.from?.getTime(), 
                        lastReviewedEnd: range?.to?.getTime()
                      }))}
                      className="w-full"
                    />
                 </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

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
                        <TableHead className="font-bold py-4 pl-6 w-[200px] shrink-0">Từ vựng</TableHead>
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
                            <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-[100px]" /></TableCell>
                            <TableCell className="py-4 pl-6"><Skeleton className="h-5 w-[200px]" /></TableCell>
                            <TableCell><Skeleton className="h-5 min-w-[500px]" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                            <TableCell className="text-center w-24"><Skeleton className="h-5 w-8 mx-auto" /></TableCell>
                            <TableCell className="text-right pr-6 sticky right-0 bg-background z-10 border-l"><Skeleton className="h-9 w-20 ml-auto" /></TableCell>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent variant="error">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa từ vựng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa từ vựng này khỏi Wordbook không? Hành động này sẽ không xóa lịch sử trong các Session cũ.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete} isLoading={isDeleting}>
              Xóa ngay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailWord} onOpenChange={(open) => !open && setDetailWord(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Chi tiết từ vựng</DialogTitle>
          </DialogHeader>
          {detailWord && (
            <div className="space-y-4">

              {/* Metadata Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Chủ đề
                  </span>
                  <p className="text-sm font-bold text-foreground line-clamp-1 truncate" title={detailWord.topic}>
                    {detailWord.topic || '---'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Chủ đề phụ
                  </span>
                  <p className="text-sm font-semibold text-muted-foreground line-clamp-1 truncate" title={detailWord.subTopic}>
                    {detailWord.subTopic || '---'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Trình độ
                  </span>
                  <div className="flex items-center pt-0.5">
                    {detailWord.level ? (
                      <CEFRBadge level={detailWord.level} mode="full" size="sm" />
                    ) : (
                      <span className="text-sm font-semibold text-muted-foreground">---</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2">
                <h2 className="text-2xl font-bold text-primary">{toSentenceCase(detailWord.word)}</h2>
                <div className="flex items-center gap-2"><WordPOSTag pos={detailWord.lexicalData.pos} variant="solid" />
                  <WordTranscription transcription={detailWord.lexicalData.transliteration} />
                  <TTSButton text={detailWord.word} size={16} /></div>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1 dark:bg-primary/20">V</span>
                  <p className="text-sm text-foreground font-bold">
                    {detailWord.lexicalData.defVi || 'Chưa cập nhật'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <span className="shrink-0 text-xs font-black w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20">E</span>
                  <p className="text-sm text-muted-foreground font-medium italic">
                    {detailWord.lexicalData.defEn || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              {/* Examples */}
              {(detailWord.lexicalData.exampleEn || detailWord.lexicalData.exampleVi) && (
                <div className="relative pl-5 space-y-2 py-4">
                    <div className="absolute left-0 top-4 bottom-4 w-1 bg-primary/20 rounded-full dark:bg-primary/30" />
                    <div className="flex items-start gap-2">
                        <p className="text-sm text-foreground/80 font-medium italic">
                            "
                            <HighlightedText 
                                text={detailWord.lexicalData.exampleEn || ''} 
                                highlights={detailWord.word} 
                                highlightClassName="text-primary underline-offset-4"
                            />
                            "
                        </p>
                        <TTSButton text={detailWord.lexicalData.exampleEn || ''} size={12} className="p-1 mt-0.5 shrink-0" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                        {detailWord.lexicalData.exampleVi}
                    </p>
                </div>
              )}

              <div className="bg-muted rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground font-medium">Lần cuối ôn tập:</span>
                  <span className="font-bold">
                    {detailWord.masteryStats.lastReviewedAt 
                      ? format(detailWord.masteryStats.lastReviewedAt, 'HH:mm dd/MM/yyyy')
                      : 'Chưa từng ôn'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground font-medium">Tổng số lần ôn:</span>
                  <Badge variant="brandPrimary" className="font-bold" mode="subtle">
                    {detailWord.masteryStats.reviewCount}
                  </Badge>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discovery History Dialog */}
      <Dialog open={!!discoveryWord} onOpenChange={(open) => !open && setDiscoveryWord(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <BookOpenText size={22} className="text-primary" />
              Nguồn gốc từ vựng: <span className="text-primary">{discoveryWord?.word}</span>
            </DialogTitle>
            <p className="text-xs text-muted-foreground font-medium italic">
              Những nguồn bạn đã thêm từ này vào.
            </p>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-1 scrollbar-hide">
            {discoveryWord && (
              <div className="relative space-y-4 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted-foreground/10 before:to-transparent">
                {discoveryWord.sources.map((source, index) => {
                  const isSession = source.type === 'SESSION';
                  return (
                    <div key={index} className="relative flex items-start gap-4">
                      {/* Icon Container */}
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background shadow-sm z-10 shrink-0">
                        {isSession ? <BookOpenText size={18} /> : <Plus size={18} />}
                      </div>
                      {/* Card content */}
                      <div className="flex-1 p-4 rounded-xl border space-y-4">
                        <div className="flex items-center justify-between">
                          <Badge 
                            variant={isSession ? "info" : "success"} 
                            mode="subtle" 
                          >
                            {isSession ? 'CAM Method Session' : 'Manual Entry'}
                          </Badge>
                          <time className="text-xs text-muted-foreground">
                            {format(source.addedAt, 'dd/MM/yyyy • HH:mm')}
                          </time>
                        </div>
                        <div className="text-sm font-bold text-foreground leading-relaxed">
                          {isSession ? (
                            <div className="flex items-center gap-2">
                              <span className="w-full line-clamp-1">Được add thông qua session</span>
                              <Badge variant="brandPrimary" mode="subtle" className="w-full line-clamp-1">
                                #{source.referenceId}
                              </Badge>
                            </div>
                          ) : (
                            'Đã thêm thủ công vào Wordbook cá nhân'
                          )}
                        </div>
                        {isSession && source.referenceId && (
                            <Button 
                              variant="link" 
                              size="link"
                              onClick={() => window.open(`/learning/vocabulary/cam-method/sessions/${source.referenceId}`, '_blank')}
                              endIcon={<ArrowRight size={14} />}
                            >
                              Chi tiết Session
                            </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscoveryWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review History Dialog */}
      <Dialog open={!!reviewHistoryWord} onOpenChange={(open) => !open && setReviewHistoryWord(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <HistoryIcon size={22} className="text-primary" />
              Lịch sử ôn tập: <span className="text-primary">{reviewHistoryWord?.word}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-1 scrollbar-hide">
            {reviewHistoryWord && (
              <div className="py-4 space-y-4">
                {reviewHistoryWord.masteryStats.reviewHistory?.length > 0 ? (
                  <div className="space-y-3">
                    {[...reviewHistoryWord.masteryStats.reviewHistory]
                      .sort((a, b) => b - a)
                      .map((timestamp, index) => {
                        const reviewNumber = reviewHistoryWord.masteryStats.reviewHistory.length - index;
                        return (
                          <div key={index} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                {reviewNumber}
                              </div>
                              <span className="text-sm font-medium">Ôn tập lần {reviewNumber}</span>
                            </div>
                            <time className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                              {format(timestamp, 'dd/MM/yyyy • HH:mm:ss')}
                            </time>
                          </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
                    <HistoryIcon size={48} strokeWidth={1} />
                    <p className="font-medium">Chưa có lịch sử ôn tập nào</p>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewHistoryWord(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
    </div>
  );
}
