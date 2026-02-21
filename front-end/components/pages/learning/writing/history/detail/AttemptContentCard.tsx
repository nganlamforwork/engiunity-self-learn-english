"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { WritingAttempt } from "@/types/writing";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";

interface AttemptContentCardProps {
  attempt: WritingAttempt;
  wordCount: number;
}

/**
 * Component for displaying the band score summary or submission status.
 */
function ScoreSummary({ attempt }: { attempt: WritingAttempt }) {
  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background">
      <CardContent className="p-4 sm:p-6">
        {attempt.status === "GRADED" ? (
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            {/* Main Band Score */}
            <div className="flex flex-col items-center justify-center text-center space-y-2 min-w-[140px]">
              <span className="text-6xl font-black text-primary leading-none">
                7.5
              </span>
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                Writing Task 1
              </span>
            </div>

            {/* Criteria Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 flex-1">
              {[
                { label: "Task Achievement", score: "8.0" },
                { label: "Coherence and Cohesion", score: "7.0" },
                { label: "Lexical Resource", score: "7.0" },
                { label: "Grammatical Range and Accuracy", score: "7.0" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 border-b border-border/50 pb-2"
                >
                  <span className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="text-lg font-black text-primary/80">
                    {item.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={CheckCircle2}
            title={attempt.status === "SUBMITTED" ? "Bài làm đang chờ chấm" : "Chưa có kết quả chấm"}
            description={
              attempt.status === "SUBMITTED"
                ? "Vui lòng nhấn nút 'Chấm ngay' phía trên để nhận đánh giá chi tiết từ AI."
                : "Bạn chưa hoàn thành và nộp bài để có thể nhận được kết quả chấm."
            }
            variant="ghost"
            className="py-6"
          />
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Component for displaying the user's written content.
 */
function WritingContent({
  attempt,
  wordCount,
}: {
  attempt: WritingAttempt;
  wordCount: number;
}) {
  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background">
      <CardContent className="p-4 sm:p-6 min-h-[300px] flex flex-col gap-4">
        {/* Simplified internal header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <FileText size={16} />
            Bài làm của bạn
          </div>
        <Badge variant="info" mode="subtle">
            {wordCount} từ
        </Badge>
        </div>

        <div className="flex-1">
          {attempt.content ? (
            <div className="text-foreground leading-loose whitespace-pre-wrap font-normal text-lg">
              {attempt.content}
            </div>
          ) : (
          <EmptyState
            icon={AlertCircle}
            title="Chưa có nội dung"
            description={
              attempt.status === "ABANDONED"
                ? "Lượt làm bài này đã bị bỏ cuộc nên không có nội dung lưu lại."
                : "Nội dung bài viết hiện đang trống."
            }
            variant="ghost"
            className="py-12"
          />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function AttemptContentCard({
  attempt,
  wordCount,
}: AttemptContentCardProps) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden bg-gradient-to-b from-primary/30 to-primary/10 rounded-3xl shadow-none border-0">
        <CardContent className="p-4 sm:p-6 space-y-6">
          <ScoreSummary attempt={attempt} />
          <WritingContent attempt={attempt} wordCount={wordCount} />
        </CardContent>
      </Card>
    </div>
  );
}
