"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { WritingAttempt } from "@/types/writing";
import { format } from "date-fns";
import { BookOpen, Calendar, CheckCircle2, ChevronRight, Clock, PenLine, RefreshCw } from "lucide-react";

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
        dot: "bg-warning border-warning ring-4 ring-warning",
        line: "bg-warning",
        card: "bg-warning-subtle border-warning shadow-sm shadow-warning-subtle",
        label: "Đang dở",
        labelClass: "text-warning bg-warning-subtle border-warning",
        titleClass: "text-warning",
        primaryBtn: "warning" as const,
      };
    case "SUBMITTED":
      return {
        dot: "bg-info border-info",
        line: "bg-info",
        card: "bg-info-subtle border-info shadow-sm shadow-info-subtle",
        label: "Chờ chấm",
        labelClass: "text-info bg-info-subtle border-info",
        titleClass: "text-info",
        primaryBtn: "info" as const,
      };
    case "GRADED":
      return {
        dot: "bg-success border-success",
        line: "bg-success shadow-[0_0_8px_rgba(34,197,94,0.3)]",
        card: "bg-success-subtle border-success shadow-sm shadow-success-subtle",
        label: "Đã chấm",
        labelClass: "text-success bg-success-subtle border-success",
        titleClass: "text-success",
        primaryBtn: "success" as const,
      };
    default: // ABANDONED
      return {
        dot: "bg-destructive border-destructive",
        line: "bg-muted",
        card: "bg-destructive-subtle border-destructive shadow-sm shadow-destructive-subtle",
        label: "Bỏ cuộc",
        labelClass: "text-destructive bg-destructive-subtle border-destructive",
        titleClass: "text-destructive",
        primaryBtn: "destructive" as const,
      };
  }
}

export function TaskAttemptItem({ attempt, index, isLast, onAction }: TaskAttemptItemProps) {
  const meta = getStatusMeta(attempt.status);
  const isActive = attempt.status === "IN_PROGRESS";

  return (
    <div className="relative">
      {/* Connecting line */}
      {!isLast && (
        <div className={cn(
          "absolute -left-[34.5px] md:-left-[50.5px] top-6 w-1 h-[calc(100%+24px)] transition-colors duration-500",
          meta.line
        )} />
      )}

      {/* Status dot */}
      <div className={cn(
        "absolute -left-[42px] md:-left-[58px] top-1.5 h-5 w-5 rounded-full border-4 transition-all duration-500 z-10",
        meta.dot,
        isActive && "animate-pulse"
      )} />

      {/* Card */}
      <div className={cn(
        "p-4 rounded-2xl border transition-all duration-300 space-y-2.5",
        meta.card
      )}>
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <h4 className={cn("text-lg font-bold", meta.titleClass)}>
            Lần #{index + 1}
          </h4>
          <div className={cn(
            "whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border",
            meta.labelClass
          )}>
            {attempt.status === "GRADED" && <CheckCircle2 size={10} strokeWidth={3} />}
            {meta.label}
          </div>
        </div>

        {/* Meta info row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {/* Mode */}
          <span className="flex items-center gap-1.5">
            {attempt.practiceMode === "MOCK_TEST" ? (
              <><PenLine size={12} className="text-primary" /> Thi thử</>
            ) : (
              <><BookOpen size={12} /> Luyện tập</>
            )}
          </span>

          {/* Time spent */}
          {attempt.timeSpentSeconds != null && attempt.timeSpentSeconds > 0 && (
            <span className="flex items-center gap-1.5">
              <Clock size={12} />
              {Math.floor(attempt.timeSpentSeconds / 60)} phút {(attempt.timeSpentSeconds % 60).toString().padStart(2, "0")} giây
            </span>
          )}

          {/* Active indicator */}
          {isActive && (
            <span className="flex items-center gap-1.5 font-medium text-warning animate-pulse">
              <RefreshCw size={12} className="animate-spin" /> Chưa nộp
            </span>
          )}
        </div>

        {/* Timestamps */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar size={12} className="text-info shrink-0" />
            <span>Bắt đầu:</span>
            <span className="font-semibold text-foreground whitespace-nowrap">
              {format(new Date(attempt.startedAt), "HH:mm · dd/MM /yyyy")}
            </span>
          </span>
          {attempt.submittedAt && (
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={12} className="text-success shrink-0" />
              <span>Nộp bài:</span>
              <span className="font-semibold text-foreground whitespace-nowrap">
                {format(new Date(attempt.submittedAt), "HH:mm · dd/MM /yyyy")}
              </span>
            </span>
          )}
        </div>

        <div className="flex gap-2">
          {attempt.status === "IN_PROGRESS" ? (
            <Button
              onClick={() => onAction(attempt.id, attempt.status)}
              variant={meta.primaryBtn}
              size="sm"
              endIcon={<ChevronRight size={13} />}
            >
              Tiếp tục làm
            </Button>
          ) : attempt.status === "ABANDONED" ? (
            <Button
              onClick={() => onAction(attempt.id, "VIEW_CONTENT")}
              variant="ghost"
              size="sm"
            >
              Xem bài làm
            </Button>
          ) : (
            <>
              <Button
                onClick={() => onAction(attempt.id, "VIEW_CONTENT")}
                variant="ghost"
                size="sm"
              >
                Xem bài làm
              </Button>
              {attempt.status === "SUBMITTED" && (
                <Button
                  onClick={() => onAction(attempt.id, attempt.status)}
                  variant={meta.primaryBtn}
                  size="sm"
                >
                  Chấm ngay
                </Button>
              )}
              {attempt.status === "GRADED" && (
                <Button
                  onClick={() => onAction(attempt.id, attempt.status)}
                  variant={meta.primaryBtn}
                  size="sm"
                  endIcon={<ChevronRight size={13} />}
                >
                  Xem kết quả
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
