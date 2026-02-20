"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WritingAttempt } from "@/types/writing";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";

interface AttemptContentCardProps {
  attempt: WritingAttempt;
  wordCount: number;
}

export function AttemptContentCard({
  attempt,
  wordCount,
}: AttemptContentCardProps) {
  return (
    <div className="space-y-8">
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-secondary/30 border-b border-border/50 py-4 px-6">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <FileText size={20} className="text-primary" />
              Nội dung bài làm
            </CardTitle>
            <Badge variant="secondary" className="font-mono text-xs">
              {wordCount} từ
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {attempt.content ? (
            <div className="text-foreground leading-loose whitespace-pre-wrap font-medium text-lg min-h-[200px]">
              {attempt.content}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground italic space-y-2">
              <AlertCircle size={32} strokeWidth={1.5} />
              <p>
                {attempt.status === "ABANDONED"
                  ? "Bài làm này đã bị bỏ cuộc và không có nội dung."
                  : attempt.status === "NOT_STARTED" ||
                    attempt.status === "IN_PROGRESS"
                  ? "Bạn chưa hoàn thành bài viết này."
                  : "Không có nội dung cho bài làm này."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Placeholder for AI feedback */}
      {attempt.status === "GRADED" && (
        <Card className="border-success/30 bg-success-subtle/20 shadow-none border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-12 space-y-4 text-center">
            <div className="h-16 w-16 rounded-full bg-success-subtle flex items-center justify-center text-success">
              <CheckCircle2 size={32} />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-success">
                Kết quả chấm bài
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Chức năng chấm bài AI tự động đang được phát triển. Bạn sẽ sớm có
                thể xem điểm band score và feedback chi tiết tại đây.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
