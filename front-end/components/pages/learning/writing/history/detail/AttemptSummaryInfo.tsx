"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatFullDateTime } from "@/lib/date-utils";
import { WritingAttempt } from "@/types/writing";
import { BookX, Calendar, CheckCircle2, Clock } from "lucide-react";

interface AttemptSummaryInfoProps {
  attempt: WritingAttempt;
}

export function AttemptSummaryInfo({ attempt }: AttemptSummaryInfoProps) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4 sm:p-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        {/* Timestamps Group */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 flex-1 min-w-0">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Calendar size={14} className="shrink-0" /> Khởi tạo
            </span>
            <span className="text-md font-semibold text-foreground whitespace-nowrap">
              {formatFullDateTime(attempt.createdAt)}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-primary flex items-center gap-1.5">
              <Clock size={14} className="shrink-0" /> Bắt đầu
            </span>
            <span className="text-md font-semibold text-foreground whitespace-nowrap">
              {attempt.startedAt ? formatFullDateTime(attempt.startedAt) : "—"}
            </span>
          </div>

          {attempt.submittedAt && (
            <div className="flex flex-col gap-0.5">
              <span className="text-sm text-success flex items-center gap-1.5">
                <CheckCircle2 size={14} className="shrink-0 text-success" /> Hoàn thành
              </span>
              <span className="text-md font-semibold text-foreground whitespace-nowrap">
                {formatFullDateTime(attempt.submittedAt)}
              </span>
            </div>
          )}

          {attempt.abandonedAt && (
            <div className="flex flex-col gap-0.5">
              <span className="text-sm text-destructive flex items-center gap-1.5">
                <BookX size={12} className="shrink-0 text-destructive" /> Bỏ cuộc
              </span>
              <span className="text-md font-semibold text-foreground whitespace-nowrap">
                {formatFullDateTime(attempt.abandonedAt)}
              </span>
            </div>
          )}
        </div>

        <Separator orientation="vertical" className="hidden lg:block h-10 w-[1px] bg-border" />

        {/* Analytics Group */}
        <div className="flex items-center gap-8">
          <div className="flex flex-col gap-0.5 text-left">
            <span className="text-sm text-muted-foreground">Thời gian làm bài</span>
            <span className="text-2xl font-black text-primary">
              {attempt.timeSpentSeconds
                ? `${Math.floor(attempt.timeSpentSeconds / 60)} phút ${
                    attempt.timeSpentSeconds % 60
                  } giây`
                : "—"}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 items-end lg:items-start">
             <span className="text-sm text-muted-foreground">Chế độ</span>
             <Badge variant="info" mode="subtle" size="md" className="font-bold">
               {attempt.practiceMode === "MOCK_TEST" ? "Thi thử" : "Luyện tập"}
             </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
