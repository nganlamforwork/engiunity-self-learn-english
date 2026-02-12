"use client";

import { 
  SessionStatus, 
  SessionPhase, 
  VocabSourceTag, 
  VocabSessionFilter,
  SESSION_PHASE_METADATA
} from '@/types/vocab';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SessionFiltersProps {
  filters: VocabSessionFilter;
  onFilterChange: (filters: VocabSessionFilter) => void;
}

export const SessionFilters = ({ filters, onFilterChange }: SessionFiltersProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (field: keyof VocabSessionFilter, value: any) => {
    onFilterChange({ ...filters, [field]: value === 'all' ? undefined : value });
  };

  const clearFilters = () => {
    onFilterChange({});
  };

  const activeFilterCount = Object.keys(filters).filter(k => k !== 'topic' && k !== 'status').length;

  return (
    <div className="flex flex-col gap-4">
      {/* Basic Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        {/* Topic Search - Flex Grow */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm theo chủ đề..."
            className="pl-10 h-10 rounded-lg bg-background"
            value={filters.topic || ''}
            onChange={(e) => handleInputChange('topic', e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status Filter */}
          <Select 
            value={filters.status || 'all'} 
            onValueChange={(val) => handleInputChange('status', val)}
          >
            <SelectTrigger className="h-10 w-full sm:w-[160px] rounded-lg bg-background">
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

          {Object.keys(filters).length > 0 && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={clearFilters}
              className="h-10 w-10 rounded-lg text-muted-foreground hover:text-destructive transition-colors"
              title="Xóa bộ lọc"
            >
              <X size={18} />
            </Button>
          )}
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
                  value={filters.level || 'all'} 
                  onValueChange={(val) => handleInputChange('level', val)}
                >
                  <SelectTrigger className="h-9 rounded-lg bg-background border-border/50">
                    <SelectValue placeholder="Chọn trình độ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="A1">A1 - Beginner</SelectItem>
                    <SelectItem value="A2">A2 - Elementary</SelectItem>
                    <SelectItem value="B1">B1 - Intermediate</SelectItem>
                    <SelectItem value="B2">B2 - Upper Intermediate</SelectItem>
                    <SelectItem value="C1">C1 - Advanced</SelectItem>
                    <SelectItem value="C2">C2 - Proficiency</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Phase Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">Giai đoạn</label>
                <Select 
                  value={filters.phase || 'all'} 
                  onValueChange={(val) => handleInputChange('phase', val)}
                >
                  <SelectTrigger className="h-9 rounded-lg bg-background border-border/50">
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
                  value={filters.sourceTag || 'all'} 
                  onValueChange={(val) => handleInputChange('sourceTag', val)}
                >
                  <SelectTrigger className="h-9 rounded-lg bg-background border-border/50">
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
