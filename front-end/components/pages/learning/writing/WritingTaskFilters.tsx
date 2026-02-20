"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WRITING_TASK_SOURCE_BADGE } from '@/lib/constants/writing-source-badges';
import { TASK_1_SUBTYPES, TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from '@/lib/constants/writing-task-subtypes';
import { cn } from '@/lib/utils';
import { WritingTaskDifficulty, WritingTaskFilter } from '@/types/writing';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import React, { useState } from 'react';

interface WritingTaskFiltersProps {
  filters: WritingTaskFilter;
  onFilterChange: (filters: WritingTaskFilter) => void;
}

const DIFFICULTY_LABELS: Record<WritingTaskDifficulty, string> = {
  EASY: "Dễ",
  MEDIUM: "Trung bình",
  HARD: "Khó",
};

export const WritingTaskFilters: React.FC<WritingTaskFiltersProps> = ({
  filters,
  onFilterChange,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState<WritingTaskFilter>(filters);

  // Sync localFilters when external filters change
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleInputChange = (field: keyof WritingTaskFilter, value: any) => {
    setLocalFilters((prev: WritingTaskFilter) => ({ 
      ...prev, 
      [field]: value === 'all' ? undefined : value 
    }));
  };

  const handleSearch = () => {
    onFilterChange(localFilters);
  };

  const handleClear = () => {
    setLocalFilters({});
    onFilterChange({});
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const hasSearchActive = JSON.stringify(localFilters) !== JSON.stringify(filters);
  const hasClearActive = Object.keys(filters).length > 0;
  const activeAdvancedCount = Object.keys(localFilters).filter(k => k === 'taskSubtype' || k === 'difficulty').length;

  return (
    <div className="flex flex-col gap-4">
      {/* Basic Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Input
          placeholder="Tìm theo chủ đề, tiêu đề, nội dung..."
          startIcon={<Search size={18} />}
          value={localFilters.search || ''}
          onChange={(e) => handleInputChange('search', e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 w-full h-10"
        />

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Task Type Filter */}
          <Select 
            value={localFilters.taskType || 'all'} 
            onValueChange={(val) => handleInputChange('taskType', val)}
          >
            <SelectTrigger className="w-full sm:w-[150px] h-10">
              <SelectValue placeholder="Loại Task" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả Task</SelectItem>
              <SelectItem value="TASK_1">IELTS Task 1</SelectItem>
              <SelectItem value="TASK_2">IELTS Task 2</SelectItem>
            </SelectContent>
          </Select>

          {/* Source Filter */}
          <Select 
            value={localFilters.source || 'all'} 
            onValueChange={(val) => handleInputChange('source', val)}
          >
            <SelectTrigger className="w-full sm:w-[150px] h-10">
              <SelectValue placeholder="Nguồn đề" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả nguồn</SelectItem>
              {Object.entries(WRITING_TASK_SOURCE_BADGE).map(([value, info]) => (
                <SelectItem key={value} value={value}>{info.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Advanced Filter Toggle */}
          <Button 
            variant={showAdvanced ? "secondary" : "outline"}
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={cn(
              "h-10 gap-2 rounded-lg transition-all",
              showAdvanced && "bg-secondary text-secondary-foreground"
            )}
          >
            <Filter size={16} />
            <span className="hidden sm:inline">Bộ lọc</span>
            {activeAdvancedCount > 0 && (
              <Badge variant="secondary" className="ml-1 px-1.5 h-5 min-w-5 flex items-center justify-center rounded-full text-xs">
                {activeAdvancedCount}
              </Badge>
            )}
          </Button>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {hasSearchActive && (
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
                    title="Tìm kiếm"
                    className="h-10 w-10 shrink-0 shadow-sm"
                  >
                    <Search size={18} />
                  </Button>
                </motion.div>
              )}

              {hasClearActive && (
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
                    onClick={handleClear}
                    title="Xóa bộ lọc"
                    className="h-10 w-10 shrink-0"
                  >
                    <X size={18} />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Filters */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-secondary/20 border border-border/50">
               {/* Subtype Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Dạng bài cụ thể</label>
                <Select 
                  value={localFilters.taskSubtype || 'all'} 
                  onValueChange={(val) => handleInputChange('taskSubtype', val)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn dạng bài" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả dạng bài</SelectItem>
                    {localFilters.taskType === 'TASK_1' ? (
                      TASK_1_SUBTYPES.map(s => (
                        <SelectItem key={s} value={s}>{WRITING_TASK_SUBTYPES[s].label.vi}</SelectItem>
                      ))
                    ) : localFilters.taskType === 'TASK_2' ? (
                      TASK_2_SUBTYPES.map(s => (
                        <SelectItem key={s} value={s}>{WRITING_TASK_SUBTYPES[s].label.vi}</SelectItem>
                      ))
                    ) : (
                      Object.values(WRITING_TASK_SUBTYPES)
                        .filter(s => s.value !== 'UNKNOWN')
                        .map(s => (
                          <SelectItem key={s.value} value={s.value}>{s.label.vi}</SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Độ khó</label>
                <Select 
                  value={localFilters.difficulty || 'all'} 
                  onValueChange={(val) => handleInputChange('difficulty', val)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn độ khó" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả độ khó</SelectItem>
                    {(Object.keys(DIFFICULTY_LABELS) as WritingTaskDifficulty[]).map(d => (
                      <SelectItem key={d} value={d}>{DIFFICULTY_LABELS[d]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
