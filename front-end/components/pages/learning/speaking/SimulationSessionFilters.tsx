"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { GradingMode, QuestionsSource, SessionStatus, SpeakingSimulationSessionFilter } from '@/types/speaking-simulation';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import React, { useState } from 'react';

interface SimulationSessionFiltersProps {
  filters: SpeakingSimulationSessionFilter;
  onFilterChange: (filters: SpeakingSimulationSessionFilter) => void;
}

export const SimulationSessionFilters: React.FC<SimulationSessionFiltersProps> = ({
  filters,
  onFilterChange,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState<SpeakingSimulationSessionFilter>(filters);

  // Sync localFilters when external filters change
  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleInputChange = (field: keyof SpeakingSimulationSessionFilter, value: any) => {
    setLocalFilters(prev => ({ 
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
  const activeAdvancedCount = Object.keys(localFilters).filter(k => k === 'gradingMode' || k === 'part').length;

  return (
    <div className="flex flex-col gap-4">
      {/* Basic Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Input
          placeholder="Tìm theo chủ đề, tên phiên học..."
          startIcon={<Search size={18} />}
          value={localFilters.topic || ''}
          onChange={(e) => handleInputChange('topic', e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 w-full h-10"
        />

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Questions Source Filter */}
          <Select 
            value={localFilters.questionsSource || 'all'} 
            onValueChange={(val) => handleInputChange('questionsSource', val)}
          >
            <SelectTrigger className="w-full sm:w-[150px] h-10">
              <SelectValue placeholder="Nguồn tạo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả nguồn</SelectItem>
              <SelectItem value={QuestionsSource.AI_GENERATED}>AI Generated</SelectItem>
              <SelectItem value={QuestionsSource.MANUAL}>Thủ công</SelectItem>
              <SelectItem value={QuestionsSource.CSV_IMPORT}>Import CSV</SelectItem>
            </SelectContent>
          </Select>
          {/* Status Filter */}
          <Select 
            value={localFilters.status || 'all'} 
            onValueChange={(val) => handleInputChange('status', val)}
          >
            <SelectTrigger className="w-full sm:w-[160px] h-10">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value={SessionStatus.NEW}>Mới</SelectItem>
              <SelectItem value={SessionStatus.IN_PROGRESS}>Đang luyện tập</SelectItem>
              <SelectItem value={SessionStatus.PARTIALLY_COMPLETED}>Cần chấm điểm</SelectItem>
              <SelectItem value={SessionStatus.COMPLETED}>Hoàn thành</SelectItem>
              <SelectItem value={SessionStatus.ARCHIVED}>Lưu trữ</SelectItem>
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
                    title="Gửi bộ lọc"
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
                    title="Xóa tất cả bộ lọc"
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
               {/* Grading Mode Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Chế độ chấm điểm</label>
                <Select 
                  value={localFilters.gradingMode || 'all'} 
                  onValueChange={(val) => handleInputChange('gradingMode', val)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn chế độ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value={GradingMode.PER_PART}>Chấm từng Part</SelectItem>
                    <SelectItem value={GradingMode.FINAL}>Chấm cuối bài</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Part Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Cấu trúc Part</label>
                <Select 
                  value={localFilters.part?.toString() || 'all'} 
                  onValueChange={(val) => handleInputChange('part', val)}
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn Part" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả Parts</SelectItem>
                    <SelectItem value="1">Part 1 Only</SelectItem>
                    <SelectItem value="2">Part 2 Only</SelectItem>
                    <SelectItem value="3">Part 3 Only</SelectItem>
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
