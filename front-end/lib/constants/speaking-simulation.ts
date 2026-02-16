import { GradingMode, QuestionsSource, SessionStatus } from "@/types/speaking-simulation";
import { FileText, Globe, Sparkles } from "lucide-react";

export const SPEAKING_SESSION_STATUS_MAP = {
  [SessionStatus.NEW]: { 
    label: 'Mới', 
    className: 'bg-info/10 text-info border-info/20 dark:bg-info/20 dark:text-info/40 dark:border-info/30' 
  },
  [SessionStatus.IN_PROGRESS]: { 
    label: 'Đang luyện tập', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.PARTIALLY_COMPLETED]: { 
    label: 'Cần chấm điểm', 
    className: 'bg-warning/10 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning/40 dark:border-warning/30' 
  },
  [SessionStatus.COMPLETED]: { 
    label: 'Hoàn thành', 
    className: 'bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30' 
  },
  [SessionStatus.ARCHIVED]: { 
    label: 'Lưu trữ', 
    className: 'bg-muted/20 text-muted-foreground border-muted/30 dark:bg-muted/20 dark:text-muted-foreground dark:border-muted/30' 
  },
  [SessionStatus.DELETED]: { 
    label: 'Đã xóa', 
    className: 'bg-destructive/10 text-destructive border-destructive/20 dark:bg-destructive/10 dark:text-destructive dark:border-destructive/20' 
  },
};

export const SPEAKING_GRADING_MODE_LABELS: Record<GradingMode, string> = {
  [GradingMode.PER_PART]: 'Chấm từng Part',
  [GradingMode.FINAL]: 'Chấm cuối cùng'
};

export const SPEAKING_SOURCE_LABELS = {
  [QuestionsSource.AI_GENERATED]: { 
    label: 'AI Generated', 
    icon: Sparkles, 
    className: 'text-info bg-info/10 dark:bg-info/10',
    color: 'text-purple-500' 
  },
  [QuestionsSource.MANUAL]: { 
    label: 'Thủ công', 
    icon: FileText, 
    className: 'text-warning bg-warning/10 dark:bg-warning/10',
    color: 'text-info' 
  },
  [QuestionsSource.CSV_IMPORT]: { 
    label: 'Import CSV', 
    icon: Globe, 
    className: 'text-purple-600 bg-purple-50 dark:bg-purple-500/10',
    color: 'text-warning' 
  },
};
