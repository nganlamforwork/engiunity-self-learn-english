"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WritingAttempt } from "@/types/writing";
import { format } from "date-fns";
import { BookOpen, Clock, PenLine } from "lucide-react";

interface TaskAttemptItemProps {
  attempt: WritingAttempt;
  onAction: (attemptId: string, status: string) => void;
}

export function TaskAttemptItem({ attempt, onAction }: TaskAttemptItemProps) {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl border bg-card hover:border-primary/40 hover:shadow-md transition-all group">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-sm text-foreground">
          {format(new Date(attempt.startedAt), "HH:mm • dd/MM/yyyy")}
        </span>
        <Badge 
          variant={
            attempt.status === "IN_PROGRESS" ? "warning" : 
            attempt.status === "SUBMITTED" ? "info" : 
            attempt.status === "GRADED" ? "success" : 
            "destructive"
          } 
          mode="subtle"
        >
          {attempt.status === "IN_PROGRESS" ? "Dang dở" : 
           attempt.status === "SUBMITTED" ? "Chờ chấm" : 
           attempt.status === "GRADED" ? "Hoàn thành" : 
           "Bỏ cuộc"}
        </Badge>
      </div>
      
      <div className="flex flex-col gap-2 text-xs font-medium text-muted-foreground">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            {attempt.practiceMode === "MOCK_TEST" ? (
              <>
                <PenLine size={14} className="text-primary"/> Thi thử
              </>
            ) : (
              <>
                <BookOpen size={14}/> Luyện tập
              </>
            )}
          </span>
          {attempt.timeSpentSeconds != null && attempt.timeSpentSeconds > 0 && (
            <span className="flex items-center gap-1.5 opacity-80">
              <Clock size={13} />
              {Math.floor(attempt.timeSpentSeconds / 60)}p {(attempt.timeSpentSeconds % 60).toString().padStart(2, '0')}s
            </span>
          )}
        </div>
      </div>
      
      <Button 
        variant={attempt.status === "IN_PROGRESS" ? "default" : "outline"} 
        size="sm"
        className="w-full font-bold mt-1"
        onClick={() => onAction(attempt.id, attempt.status)}
      >
        {attempt.status === "IN_PROGRESS" ? "Tiếp tục làm bài" : "Xem chi tiết"}
      </Button>
    </div>
  );
}
