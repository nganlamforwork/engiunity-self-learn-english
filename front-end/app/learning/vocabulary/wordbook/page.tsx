"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useWordbook } from '@/hooks/features/use-wordbook';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle2, Filter, History as HistoryIcon, MoreVertical, Plus, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function WordbookPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  
  const { 
    words, 
    totalElements, 
    isLoading, 
    markAsReviewed,
    deleteWord,
    isDeleting
  } = useWordbook({ search: searchQuery, page, size: 20 });

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = () => {
    if (deleteId) {
      deleteWord(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6 py-6">
      <div className="flex items-center gap-4">
        <Link href="/learning/overview">
          <Button variant="ghost" size="icon">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Cá nhân Wordbook</h2>
          <p className="text-muted-foreground">
            Lưu trữ và quản lý tất cả từ vựng bạn đã học.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-none shadow-sm bg-palette-blue-deep/5 dark:bg-palette-blue-deep/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng số từ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalElements}</div>
            <p className="text-xs text-muted-foreground">Kể từ khi bắt đầu học</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-palette-green/5 dark:bg-palette-green/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Đã thuộc ít nhất 1 lần</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {words.filter(w => w.masteryStats.reviewCount > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Số lượng từ vựng đã ôn tập</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-palette-red/5 dark:bg-palette-red/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chưa ôn tập</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-palette-red">
              {words.filter(w => w.masteryStats.reviewCount === 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Cần được củng cố bộ nhớ</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Danh sách từ vựng</CardTitle>
              <CardDescription>Tra cứu và quản lý từ vựng cá nhân.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="search"
                  placeholder="Tìm từ vựng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-md border border-input bg-background pl-8 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter size={18} />
              </Button>
              <Button size="icon">
                <Plus size={18} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Từ vựng</TableHead>
                <TableHead>Phân loại</TableHead>
                <TableHead>Nghĩa tiếng Việt</TableHead>
                <TableHead>Lần cuối ôn tập</TableHead>
                <TableHead className="text-center w-24">Số lần</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-8 mx-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-9 w-9 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : words.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Không tìm thấy từ vựng nào.
                  </TableCell>
                </TableRow>
              ) : (
                words.map((word) => (
                  <TableRow key={word.id}>
                    <TableCell className="font-bold text-lg text-primary">{word.word}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[10px] font-bold">
                        {word.lexicalData.pos || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground italic">
                      {word.lexicalData.defVi || 'Chưa có định nghĩa'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {word.masteryStats.lastReviewedAt 
                        ? format(word.masteryStats.lastReviewedAt, 'dd/MM/yyyy HH:mm')
                        : 'Chưa từng ôn tập'
                      }
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {word.masteryStats.reviewCount}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-palette-green hover:text-palette-green hover:bg-palette-green/10"
                          onClick={() => markAsReviewed(word.id)}
                        >
                          <CheckCircle2 size={16} className="mr-1" />
                          Mark Done
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-palette-blue flex items-center gap-2">
                              <HistoryIcon size={14} />
                              Lịch sử ôn tập
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-palette-red flex items-center gap-2"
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
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa từ vựng này khỏi Wordbook không? Hành động này sẽ không xóa lịch sử trong các Session cũ.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              Xóa ngay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
