"use client";

import { cn } from "@/lib/utils";
import { WritingAttempt } from "@/types/writing";
import { format } from "date-fns";
import { BookOpen, CheckCircle2, ChevronRight, Clock, PenLine, RefreshCw } from "lucide-react";

interface TaskAttemptItemProps {
  attempt: WritingAttempt;
  index: number;
  isLast: boolean;
  onAction: (attemptId: string, status: string) => void;
}

function getStatusMeta(status: string) {
  switch (status) {
    case "IN_PROGRESS":
      return {
        dot: "bg-warning border-warning ring-4 ring-warning/10 dark:ring-warning/20",
        line: "bg-warning/40",
        card: "bg-warning-subtle border-warning/30 shadow-sm shadow-warning/5 dark:border-warning/30",
        label: "Đang dở",
        labelClass: "text-warning bg-warning/10 border-warning/20 dark:bg-warning/5 dark:border-warning/10 dark:text-warning",
        title: "text-warning",
        cta: "Tiếp tục làm bài",
        ctaClass: "text-warning",
      };
    case "SUBMITTED":
      return {
        dot: "bg-info border-info",
        line: "bg-info/40",
        card: "bg-info/5 border-info/30 hover:border-info/60 dark:bg-info/5 dark:border-info/20",
        label: "Chờ chấm",
        labelClass: "text-info bg-info/10 border-info/20 dark:bg-info/5 dark:border-info/10 dark:text-info",
        title: "text-info",
        cta: "Xem chi tiết",
        ctaClass: "text-info",
      };
    case "GRADED":
      return {
        dot: "bg-success border-success",
        line: "bg-success shadow-[0_0_8px_rgba(34,197,94,0.3)]",
        card: "bg-success/5 border-success/30 hover:border-success/60 opacity-90 dark:bg-success/5 dark:border-success/20",
        label: "Đã chấm",
        labelClass: "text-success bg-success/10 border-success/20 dark:bg-success/5 dark:border-success/10 dark:text-success",
        title: "text-success",
        cta: "Xem kết quả",
        ctaClass: "text-success",
      };
    default: // ABANDONED
      return {
        dot: "bg-muted border-border",
        line: "bg-muted",
        card: "bg-muted border-transparent",
        label: "Bỏ cuộc",
        labelClass: "text-muted-foreground bg-muted border-border",
        title: "text-muted-foreground",
        cta: "Xem chi tiết",
        ctaClass: "text-muted-foreground",
      };
  }
}

export function TaskAttemptItem({ attempt, index, isLast, onAction }: TaskAttemptItemProps) {
  const meta = getStatusMeta(attempt.status);
  const isActive = attempt.status === "IN_PROGRESS";

  return (
    <div className="relative">
      {/* Connecting vertical line to next item */}
      {!isLast && (
        <div className={cn(
          "absolute -left-[34.5px] md:-left-[50.5px] top-6 w-1 h-[calc(100%+24px)] transition-colors duration-500",
          meta.line
        )} />
      )}

      {/* Status dot on the timeline */}
      <div className={cn(
        "absolute -left-[42px] md:-left-[58px] top-1 h-5 w-5 rounded-full border-4 transition-all duration-500 z-10",
        meta.dot,
        isActive && "animate-pulse"
      )} />

      {/* Card content */}
      <div
        onClick={() => onAction(attempt.id, attempt.status)}
        className={cn(
          "group relative p-4 rounded-2xl border transition-all duration-300 cursor-pointer hover:shadow-md overflow-hidden",
          meta.card
        )}
      >
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <h4 className={cn("text-sm font-bold", meta.title)}>
            Lần {index + 1} — {format(new Date(attempt.startedAt), "HH:mm • dd/MM/yyyy")}
          </h4>
          <div className={cn(
            "self-start sm:self-auto whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border",
            meta.labelClass
          )}>
            {attempt.status === "GRADED" && <CheckCircle2 size={10} strokeWidth={3} />}
            {meta.label}
          </div>
        </div>

        {/* Sub-info + hover CTA */}
        <div className="relative">
          <div className={cn(
            "flex items-center gap-4 text-xs font-medium text-muted-foreground transition-all duration-300",
            "group-hover:opacity-0 group-hover:translate-y-1"
          )}>
            <span className="flex items-center gap-1.5">
              {attempt.practiceMode === "MOCK_TEST" ? (
                <><PenLine size={13} className="text-primary" /> Thi thử</>
              ) : (
                <><BookOpen size={13} /> Luyện tập</>
              )}
            </span>
            {attempt.timeSpentSeconds != null && attempt.timeSpentSeconds > 0 && (
              <span className="flex items-center gap-1.5 opacity-80">
                <Clock size={12} />
                {Math.floor(attempt.timeSpentSeconds / 60)}p {(attempt.timeSpentSeconds % 60).toString().padStart(2, "0")}s
              </span>
            )}
            {isActive && (
              <span className="flex items-center gap-1.5 opacity-80">
                <RefreshCw size={12} className="animate-spin" /> Chưa nộp
              </span>
            )}
          </div>

          <div className={cn(
            "absolute inset-0 flex items-center gap-1 text-xs font-semibold",
            "opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300",
            meta.ctaClass
          )}>
            {meta.cta} <ChevronRight size={14} strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
}
