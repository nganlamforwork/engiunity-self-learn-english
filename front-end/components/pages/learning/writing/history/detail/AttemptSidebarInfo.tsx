"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatFullDateTime } from "@/lib/date-utils";
import { WritingAttempt } from "@/types/writing";
import { BookX, Calendar, CheckCircle2, Clock } from "lucide-react";

interface AttemptSidebarInfoProps {
  attempt: WritingAttempt;
}

export function AttemptSidebarInfo({ attempt }: AttemptSidebarInfoProps) {
  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="p-4 border-b border-border">
        <CardTitle className="text-base font-bold">Thông tin lượt làm</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-2">
            <Calendar size={14} /> Khởi tạo
          </span>
          <span className="font-semibold text-foreground">
            {formatFullDateTime(attempt.createdAt)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-2">
            <Clock size={14} /> Bắt đầu
          </span>
          <span className="font-semibold text-foreground">
            {attempt.startedAt ? formatFullDateTime(attempt.startedAt) : "—"}
          </span>
        </div>

        {attempt.submittedAt && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <CheckCircle2 size={14} className="text-success" /> Hoàn thành
            </span>
            <span className="font-semibold text-foreground">
              {formatFullDateTime(attempt.submittedAt)}
            </span>
          </div>
        )}

        {attempt.abandonedAt && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <BookX size={14} className="text-destructive" /> Bỏ cuộc
            </span>
            <span className="font-semibold text-foreground">
              {formatFullDateTime(attempt.abandonedAt)}
            </span>
          </div>
        )}

        <Separator />

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Thời gian làm bài</span>
          <span className="font-bold text-lg text-primary">
            {attempt.timeSpentSeconds
              ? `${Math.floor(attempt.timeSpentSeconds / 60)} phút ${
                  attempt.timeSpentSeconds % 60
                } giây`
              : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Chế độ</span>
          <Badge variant="info" mode="subtle" size="md">
            {attempt.practiceMode === "MOCK_TEST" ? "Thi thử" : "Luyện tập"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
