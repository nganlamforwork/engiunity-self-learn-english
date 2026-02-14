import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { CEFR_LEVEL_LIST } from '@/lib/constants/vocab';
import { VocabWordbookFilters } from '@/types/vocab';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Filter, Search, X } from 'lucide-react';
import React from 'react';
import { DateRange } from "react-day-picker";

interface WordbookFiltersProps {
  isLoading: boolean;

  
  tempFilters: VocabWordbookFilters;
  setTempFilters: React.Dispatch<React.SetStateAction<VocabWordbookFilters>>;
  
  onSearch: () => void;
  onClearFilters: () => void;
  
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;

  hasIconActive: boolean;
  hasClearActive: boolean;
}

export function WordbookFilters({
  isLoading,
  tempFilters,
  setTempFilters,
  onSearch,
  onClearFilters,
  showFilters,
  setShowFilters,
  hasIconActive,
  hasClearActive
}: WordbookFiltersProps) {

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <div className="space-y-4">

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
              {hasIconActive && (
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
                    onClick={onSearch}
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
                    onClick={onClearFilters}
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
  );
}
