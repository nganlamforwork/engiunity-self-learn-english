"use client";

import { WordbookStats } from '@/components/pages/learning/vocabulary/wordbook/WordbookStats';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import { useWordbook } from '@/hooks/features/use-wordbook';
import { format } from 'date-fns';
import { BookOpenText, CheckCircle2, History as HistoryIcon, MoreVertical, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function WordbookPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const size = 15;
  
  const { 
    words, 
    totalElements, 
    totalPages,
    isLoading, 
    markAsReviewed,
    deleteWord,
    isDeleting,
    refetch
  } = useWordbook({ search: searchQuery, page, size });

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = () => {
    if (deleteId) {
      deleteWord(deleteId);
      setDeleteId(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setPage(0);
  };

  const hasActiveFilters = searchQuery.length > 0;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Wordbook"
        description="Lưu trữ và quản lý tất cả từ vựng bạn đã học."
        showBack={false}
        icon={BookOpenText}
      />

      <WordbookStats 
        total={totalElements}
        mastered={words.filter(w => w.masteryStats.reviewCount > 0).length}
        unmastered={words.filter(w => w.masteryStats.reviewCount === 0).length}
      />

      {/* Filters & Actions Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <Input 
          placeholder="Tìm từ vựng..."
          startIcon={<Search size={18} />}
          value={searchQuery || ''}
          onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
          className="flex-1 w-full min-w-[300px]"
        />

          {hasActiveFilters && (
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
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => refetch()} 
            title="Làm mới"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </Button>
          <Button startIcon={<Plus size={18} />} >
            Thêm từ vựng
          </Button>
        </div>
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
              <div className="rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary">
                      <TableHead className="font-bold py-4 pl-6 w-[200px]">Từ vựng</TableHead>
                      <TableHead className="font-bold">Định nghĩa & Nghĩa Việt</TableHead>
                      <TableHead className="font-bold">Lần cuối ôn tập</TableHead>
                      <TableHead className="font-bold text-center w-24">Số lần</TableHead>
                      <TableHead className="font-bold text-right pr-6 w-[150px]">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell className="py-4 pl-6"><Skeleton className="h-5 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                          <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                          <TableCell className="text-center"><Skeleton className="h-5 w-8 mx-auto" /></TableCell>
                          <TableCell className="text-right pr-6"><Skeleton className="h-9 w-24 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : (
                      words.map((word) => (
                        <TableRow key={word.id}>
                          <TableCell className="py-4 pl-6">
                            <div className="flex items-center gap-3">
                              <div className="flex flex-col gap-1">
                                <span className="font-bold text-lg text-primary leading-none">{word.word}</span>
                                <div className="flex items-center gap-2">
                                  <WordPOSTag pos={word.lexicalData.pos} variant="solid" />
                                  <WordTranscription transcription={word.lexicalData.transliteration} size="sm" />
                                </div>
                              </div>
                              <TTSButton text={word.word} size={16} />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {word.lexicalData.defEn && (
                                <p className="text-sm font-medium text-foreground line-clamp-1">{word.lexicalData.defEn}</p>
                              )}
                              <p className="text-sm text-muted-foreground italic line-clamp-1">
                                {word.lexicalData.defVi || 'Chưa có định nghĩa tiếng Việt'}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex flex-col">
                              {word.masteryStats.lastReviewedAt ? (
                                <>
                                  <span className="font-bold text-sm">
                                    {format(word.masteryStats.lastReviewedAt, 'HH:mm dd/MM/yyyy')}
                                  </span>
                                  <span className="text-xs text-muted-foreground uppercase font-bold">Lần cuối ôn</span>
                                </>
                              ) : (
                                <span className="text-muted-foreground italic">Chưa từng</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="brandPrimary" mode="subtle" className="font-bold">
                              {word.masteryStats.reviewCount}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <div className="flex items-center justify-end gap-1">
                              <Button 
                                variant="success" 
                                mode="subtle"
                                size="icon"
                                title="Đánh dấu đã ôn tập"
                                onClick={() => markAsReviewed(word.id)}
                              ><CheckCircle2 size={14} />
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVertical size={16} />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                  <DropdownMenuItem className="gap-2 cursor-pointer font-medium">
                                    <HistoryIcon size={14}/>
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

              <Pagination 
                currentPage={page} 
                totalPages={totalPages} 
                onPageChange={setPage}
                className="mt-4"
              />
            </div>
          )}
        </CardContent>
      </Card>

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
    </div>
  );
}
