import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GradingMode, SessionStatus, SpeakingSimulationSessionFilter } from '@/types/speaking-simulation';
import { Filter } from 'lucide-react';
import React from 'react';

interface SimulationSessionFiltersProps {
  filters: SpeakingSimulationSessionFilter;
  onFilterChange: (filters: SpeakingSimulationSessionFilter) => void;
}

export const SimulationSessionFilters: React.FC<SimulationSessionFiltersProps> = ({
  filters,
  onFilterChange,
}) => {
  const handleStatusChange = (value: string) => {
    onFilterChange({
      ...filters,
      status: value === 'all' ? undefined : (value as SessionStatus),
    });
  };

  const handleGradingModeChange = (value: string) => {
    onFilterChange({
      ...filters,
      gradingMode: value === 'all' ? undefined : (value as GradingMode),
    });
  };

  const handlePartChange = (value: string) => {
    onFilterChange({
      ...filters,
      part: value === 'all' ? undefined : parseInt(value),
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Filter size={16} />
        <span className="font-medium">Lọc:</span>
      </div>

      <Select value={filters.status || 'all'} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-[160px] h-9">
          <SelectValue placeholder="Trạng thái" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả trạng thái</SelectItem>
          <SelectItem value={SessionStatus.NOT_STARTED}>Chưa bắt đầu</SelectItem>
          <SelectItem value={SessionStatus.IN_PROGRESS}>Đang làm</SelectItem>
          <SelectItem value={SessionStatus.COMPLETED}>Hoàn thành</SelectItem>
          <SelectItem value={SessionStatus.ARCHIVED}>Lưu trữ</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.gradingMode || 'all'} onValueChange={handleGradingModeChange}>
        <SelectTrigger className="w-[160px] h-9">
          <SelectValue placeholder="Chế độ chấm" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả chế độ</SelectItem>
          <SelectItem value={GradingMode.PER_PART}>Chấm từng Part</SelectItem>
          <SelectItem value={GradingMode.FINAL}>Chấm cuối cùng</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.part?.toString() || 'all'} onValueChange={handlePartChange}>
        <SelectTrigger className="w-[140px] h-9">
          <SelectValue placeholder="Part" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả Parts</SelectItem>
          <SelectItem value="1">Part 1</SelectItem>
          <SelectItem value="2">Part 2</SelectItem>
          <SelectItem value="3">Part 3</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
