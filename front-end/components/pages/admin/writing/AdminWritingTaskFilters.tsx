"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TASK_1_SUBTYPES, TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from "@/lib/constants/writing-task-subtypes";
import { cn } from "@/lib/utils";
import type { AdminWritingTaskFilter } from "@/types/admin-writing";
import type { WritingTaskDifficulty, WritingTaskSubtype } from "@/types/writing";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, Search, X } from "lucide-react";
import { useEffect, useState } from "react";

type SourceOption = "ALL" | "SYSTEM" | "USER" | "AI";
type TaskTypeOption = "ALL" | "TASK_1" | "TASK_2";
type DifficultyOption = "ALL" | WritingTaskDifficulty;
type SubtypeOptionFilter = "ALL" | WritingTaskSubtype;

interface LocalFilterState {
  source: SourceOption;
  taskType: TaskTypeOption;
  taskSubtype: SubtypeOptionFilter;
  difficulty: DifficultyOption;
  searchBody: string;
  search: string;
  includeDeleted: boolean;
}

function toApplied(local: LocalFilterState): AdminWritingTaskFilter {
  return {
    source: local.source === "ALL" ? undefined : (local.source as any),
    taskType: local.taskType === "ALL" ? undefined : (local.taskType as any),
    taskSubtype: local.taskSubtype === "ALL" ? undefined : (local.taskSubtype as any),
    difficulty: local.difficulty === "ALL" ? undefined : (local.difficulty as any),
    searchBody: local.searchBody.trim() || undefined,
    search: local.search.trim() || undefined,
    includeDeleted: local.includeDeleted || undefined,
  };
}

function fromApplied(applied: AdminWritingTaskFilter): LocalFilterState {
  return {
    source: (applied.source as SourceOption) ?? "ALL",
    taskType: (applied.taskType as TaskTypeOption) ?? "ALL",
    taskSubtype: (applied.taskSubtype as SubtypeOptionFilter) ?? "ALL",
    difficulty: (applied.difficulty as DifficultyOption) ?? "ALL",
    searchBody: applied.searchBody ?? "",
    search: applied.search ?? "",
    includeDeleted: applied.includeDeleted ?? false,
  };
}

interface AdminWritingTaskFiltersProps {
  filters: AdminWritingTaskFilter;
  onFilterChange: (filters: AdminWritingTaskFilter) => void;
}

export function AdminWritingTaskFilters({
  filters,
  onFilterChange,
}: AdminWritingTaskFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState<LocalFilterState>(() => fromApplied(filters));

  useEffect(() => {
    setLocalFilters(fromApplied(filters));
  }, [filters]);

  const handleSearch = () => {
    onFilterChange(toApplied(localFilters));
  };

  const handleClear = () => {
    setLocalFilters({ 
      source: "ALL", 
      taskType: "ALL", 
      taskSubtype: "ALL",
      difficulty: "ALL",
      searchBody: "", 
      search: "", 
      includeDeleted: false 
    });
    onFilterChange({});
  };

  const hasSearchActive =
    JSON.stringify(toApplied(localFilters)) !== JSON.stringify(filters);
  const hasClearActive = Object.keys(filters).length > 0;
  const activeAdvancedCount =
    (localFilters.source !== "ALL" ? 1 : 0) +
    (localFilters.taskType !== "ALL" ? 1 : 0) +
    (localFilters.taskSubtype !== "ALL" ? 1 : 0) +
    (localFilters.difficulty !== "ALL" ? 1 : 0) +
    (localFilters.searchBody.trim() ? 1 : 0) +
    (localFilters.search.trim() ? 1 : 0) +
    (localFilters.includeDeleted ? 1 : 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground ml-1">
              Tìm theo đề bài (nội dung)
            </label>
            <Input
              placeholder="Tìm trong nội dung đề..."
              className="h-10 bg-background"
              value={localFilters.searchBody}
              onChange={(e) =>
                setLocalFilters((prev) => ({ ...prev, searchBody: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground ml-1">
              Tìm theo tên, chủ đề, chủ đề phụ
            </label>
            <Input
              placeholder="Tên / chủ đề / chủ đề phụ..."
              className="h-10 bg-background"
              value={localFilters.search}
              onChange={(e) =>
                setLocalFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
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
              <Badge
                variant="secondary"
                className="ml-1 px-1.5 h-5 min-w-5 flex items-center justify-center rounded-full text-xs"
              >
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
                    title="Áp dụng bộ lọc"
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

      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-secondary/20 border border-border/50">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">
                  Nguồn
                </label>
                <Select
                  value={localFilters.source}
                  onValueChange={(val) =>
                    setLocalFilters((prev) => ({ ...prev, source: val as SourceOption }))
                  }
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn nguồn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả</SelectItem>
                    <SelectItem value="SYSTEM">SYSTEM</SelectItem>
                    <SelectItem value="USER">USER</SelectItem>
                    <SelectItem value="AI">AI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">
                  Loại đề
                </label>
                <Select
                  value={localFilters.taskType}
                  onValueChange={(val) =>
                    setLocalFilters((prev) => ({ ...prev, taskType: val as TaskTypeOption }))
                  }
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Chọn loại đề" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả</SelectItem>
                    <SelectItem value="TASK_1">Task 1</SelectItem>
                    <SelectItem value="TASK_2">Task 2</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">
                  Kiểu bài viết (Subtype)
                </label>
                <Select
                  value={localFilters.taskSubtype}
                  onValueChange={(val) =>
                    setLocalFilters((prev) => ({ ...prev, taskSubtype: val as SubtypeOptionFilter }))
                  }
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Tất cả kiểu bài" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả kiểu bài</SelectItem>
                    <SelectItem value="UNKNOWN">Chưa chọn</SelectItem>
                    {localFilters.taskType === "ALL" ? (
                      Object.keys(WRITING_TASK_SUBTYPES)
                        .filter(k => k !== "UNKNOWN")
                        .map(key => (
                          <SelectItem key={key} value={key}>
                            {WRITING_TASK_SUBTYPES[key as WritingTaskSubtype].label.vi}
                          </SelectItem>
                        ))
                    ) : (
                      (localFilters.taskType === "TASK_1" ? TASK_1_SUBTYPES : TASK_2_SUBTYPES).map(key => (
                        <SelectItem key={key} value={key}>
                          {WRITING_TASK_SUBTYPES[key].label.vi}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground ml-1">
                  Độ khó
                </label>
                <Select
                  value={localFilters.difficulty}
                  onValueChange={(val) =>
                    setLocalFilters((prev) => ({ ...prev, difficulty: val as DifficultyOption }))
                  }
                >
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Tất cả độ khó" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả độ khó</SelectItem>
                    <SelectItem value="EASY">Dễ (Easy)</SelectItem>
                    <SelectItem value="MEDIUM">Trung bình (Medium)</SelectItem>
                    <SelectItem value="HARD">Khó (Hard)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2 py-2">
                <Switch
                  id="include-deleted"
                  checked={localFilters.includeDeleted}
                  onCheckedChange={(checked) =>
                    setLocalFilters((prev) => ({ ...prev, includeDeleted: checked }))
                  }
                />
                <Label htmlFor="include-deleted" className="text-sm font-medium cursor-pointer">
                  Bao gồm đề đã xóa
                </Label>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
