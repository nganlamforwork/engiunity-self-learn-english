"use client";

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CEFR_LEVEL_LIST } from '@/lib/constants/vocab';
import { cn } from '@/lib/utils';
import {
  SESSION_PHASE_METADATA,
  SessionPhase,
  SessionStatus,
  VocabSessionFilter,
  VocabSourceTag
} from '@/types/vocab';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';

interface SessionFiltersProps {
  filters: VocabSessionFilter;
  onFilterChange: (filters: VocabSessionFilter) => void;
}

export const SessionFilters = ({ filters, onFilterChange }: SessionFiltersProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState<VocabSessionFilter>(filters);

  // Sync localFilters when external filters change (e.g. from parent clear)
  useState(() => {
    setLocalFilters(filters);
  });

  const handleInputChange = (field: keyof VocabSessionFilter, value: any) => {
    setLocalFilters(prev => ({ ...prev, [field]: value === 'all' ? undefined : value }));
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
  const activeFilterCount = Object.keys(filters).filter(k => k !== 'topic' && k !== 'status').length;

  return (
    <div className="flex flex-col gap-4">
      {/* Basic Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Input
          placeholder="Tìm theo chủ đề..."
          startIcon={<Search size={18} />}
          value={localFilters.topic || ''}
          onChange={(e) => handleInputChange('topic', e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 w-full"
        />

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status Filter */}
          <Select 
            value={localFilters.status || 'all'} 
            onValueChange={(val) => handleInputChange('status', val)}
          >
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              {Object.values(SessionStatus).map((status) => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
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
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1 px-1.5 h-5 min-w-5 flex items-center justify-center rounded-full text-xs">
                {activeFilterCount}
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-secondary/20 border border-border/50">
               {/* Level Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Trình độ</label>
                <Select 
                  value={localFilters.level || 'all'} 
                  onValueChange={(val) => handleInputChange('level', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trình độ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {CEFR_LEVEL_LIST.map((level) => (
                      <SelectItem key={level.code} value={level.code}>{level.full}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Phase Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Giai đoạn</label>
                <Select 
                  value={localFilters.phase || 'all'} 
                  onValueChange={(val) => handleInputChange('phase', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn giai đoạn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {Object.values(SessionPhase).map((phase) => (
                      <SelectItem key={phase} value={phase}>
                        {SESSION_PHASE_METADATA[phase].title} - {SESSION_PHASE_METADATA[phase].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Source Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Nguồn</label>
                <Select 
                  value={localFilters.sourceTag || 'all'} 
                  onValueChange={(val) => handleInputChange('sourceTag', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn nguồn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value={VocabSourceTag.VOCAB_AUTO_GEN}>AI Tự động</SelectItem>
                    <SelectItem value={VocabSourceTag.VOCAB_MANUAL}>Thủ công</SelectItem>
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
