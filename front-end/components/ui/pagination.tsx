"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) => {
  if (totalPages <= 0) return null;

  const renderPageButtons = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={currentPage === i ? "default" : "ghost"}
          size="sm"
          className={cn(
            "h-9 w-9 rounded-xl font-bold transition-all",
            currentPage === i ? "shadow-md scale-105" : "text-muted-foreground hover:bg-secondary"
          )}
          onClick={() => onPageChange(i)}
        >
          {i + 1}
        </Button>
      );
    }
    return pages;
  };

  return (
    <div className={cn("flex flex-col items-center gap-4 mt-8 pb-4", className)}>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-xl border-border disabled:opacity-20 transition-all font-bold font-mono"
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0}
          title="Trang đầu"
        >
          <ChevronsLeft size={16} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-xl border-border disabled:opacity-20 transition-all"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          title="Trang trước"
        >
          <ChevronLeft size={18} />
        </Button>

        <div className="flex items-center gap-1 mx-2">
          {renderPageButtons()}
        </div>

        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-xl border-border disabled:opacity-20 transition-all"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          title="Trang sau"
        >
          <ChevronRight size={18} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-xl border-border disabled:opacity-20 transition-all font-bold font-mono"
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage === totalPages - 1}
          title="Trang cuối"
        >
          <ChevronsRight size={16} />
        </Button>
      </div>
      
      <div className="text-xs font-bold text-muted-foreground flex items-center gap-3">
        <div className="h-[1px] w-8 bg-border" />
        Trang {currentPage + 1} / {totalPages}
        <div className="h-[1px] w-8 bg-border" />
      </div>
    </div>
  );
};
