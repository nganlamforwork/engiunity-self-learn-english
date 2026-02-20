"use client";

import { getSubtypeLabel } from "@/lib/constants/writing-task-subtypes";
import { cn } from "@/lib/utils";
import { WritingTaskSubtype } from "@/types/writing";
import {
  BookOpen,
  HelpCircle,
  Lightbulb,
  LucideIcon,
  MessageSquareQuote,
  Scale,
  Users
} from "lucide-react";

interface Task2ThumbnailProps {
  subtype: WritingTaskSubtype;
  className?: string;
}

interface SubtypeConfig {
  icon: LucideIcon;
  gradient: string;
  iconColor: string;
}

const SUBTYPE_CONFIGS: Record<WritingTaskSubtype, SubtypeConfig> = {
  OPINION: {
    icon: MessageSquareQuote,
    gradient: "from-blue-300/20 to-blue-500/20 dark:from-blue-300/10 dark:to-blue-500/10",
    iconColor: "text-blue-500",
  },
  DISCUSSION: {
    icon: Users,
    gradient: "from-pink-300/20 to-pink-500/20 dark:from-pink-300/10 dark:to-pink-500/10",
    iconColor: "text-pink-500",
  },
  PROBLEM_SOLUTION: {
    icon: Lightbulb,
    gradient: "from-orange-300/20 to-orange-500/20 dark:from-orange-300/10 dark:to-orange-500/10",
    iconColor: "text-orange-500",
  },
  ADVANTAGE_DISADVANTAGE: {
    icon: Scale,
    gradient: "from-green-300/20 to-green-500/20 dark:from-green-300/10 dark:to-green-500/10",
    iconColor: "text-green-500",
  },
  TWO_PART_QUESTION: {
    icon: HelpCircle,
    gradient: "from-purple-300/20 to-purple-500/20 dark:from-purple-300/10 dark:to-purple-500/10",
    iconColor: "text-purple-500",
  },
  UNKNOWN: {
    icon: BookOpen,
    gradient: "from-slate-300/20 to-slate-500/20 dark:from-slate-300/10 dark:to-slate-500/10",
    iconColor: "text-slate-500",
  },
  // Task 1 subtypes (fallbacks if accidentally used here)
  BAR_CHART: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
  LINE_GRAPH: { icon: BookOpen, gradient: "from-sl  ate-200 to-slate-400", iconColor: "text-slate-500" },
  PIE_CHART: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
  TABLE: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
  MAP: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
  PROCESS: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
  MIXED: { icon: BookOpen, gradient: "from-slate-200 to-slate-400", iconColor: "text-slate-500" },
};

export const Task2Thumbnail = ({ subtype, className }: Task2ThumbnailProps) => {
  const config = SUBTYPE_CONFIGS[subtype] || SUBTYPE_CONFIGS.UNKNOWN;
  const Icon = config.icon;
  const label = getSubtypeLabel(subtype);

  return (
    <div className={cn(
      "absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br transition-transform duration-500 group-hover:scale-110",
      config.gradient,
      className
    )}>
      {/* Background Task 2 Text */}
      <div className="absolute top-1/2 left-1/2 w-full -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.03] dark:opacity-[0.05]">
        <div className="text-6xl font-black italic text-center text-balance flex flex-col">
          <span>TASK</span>
          <span>TWO</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative flex flex-col items-center gap-3">
        <div className={cn("p-4 rounded-2xl bg-background/50 backdrop-blur-md shadow-sm border border-border/20", config.iconColor)}>
          <Icon size={40} strokeWidth={1.5} />
        </div>
        <div className="flex flex-col items-center">
            <span className="text-xs font-bold text-muted-foreground mb-0.5">Task 2</span>
            <span className="text-sm font-bold text-foreground">{label}</span>
        </div>
      </div>
    </div>
  );
};
