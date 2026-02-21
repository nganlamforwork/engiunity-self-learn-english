"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { WritingAttempt } from "@/types/writing";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";

interface AttemptContentCardProps {
  attempt: WritingAttempt;
  wordCount: number;
  isGrading?: boolean;
}

const CRITERIA_LABELS: Record<string, string> = {
  taskAchievement: "Task Achievement",
  taskResponse: "Task Response",
  coherenceCohesion: "Coherence and Cohesion",
  lexicalResource: "Lexical Resource",
  grammaticalRange: "Grammatical Range and Accuracy",
};

/**
 * Component for displaying the band score summary or submission status.
 */
function ScoreSummary({
  attempt,
  isGrading,
}: {
  attempt: WritingAttempt;
  isGrading?: boolean;
}) {
  const grading = attempt.gradingContent;
  const criteria = grading?.criteria || {};

  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background">
      <CardContent className="p-4 sm:p-6">
        {attempt.status === "GRADED" ? (
          <div className="flex flex-col md:flex-row items-center justify-around gap-8 md:gap-12">
            {/* Main Band Score */}
            <div className="flex flex-col items-center justify-center text-center space-y-2 min-w-[140px]">
              <span className="text-8xl font-black text-primary">
                {grading?.overallBand?.toFixed(1) || "0.0"}
              </span>
              <span className="text-lg font-bold text-muted-foreground">
                Overall Band
              </span>
            </div>

            {/* Criteria Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {Object.entries(criteria).map(([key, item]) => (
                <div
                  key={key}
                  className="group flex items-center gap-4 cursor-default"
                >
                  {/* Score Square */}
                  <div className="w-16 h-16 shrink-0 flex items-center justify-center bg-primary-subtle group-hover:bg-primary transition-all duration-300 rounded-xl shadow-sm group-hover:shadow-md group-hover:-translate-y-0.5">
                    <span className="text-2xl font-bold text-primary group-hover:text-primary-foreground transition-colors duration-300">
                      {item.score?.toFixed(1) || "0.0"}
                    </span>
                  </div>
                  
                  {/* Criterion Label */}
                  <div className="relative pb-1">
                    <span className="text-lg font-semibold text-foreground">
                        {CRITERIA_LABELS[key] || key}
                    </span>
                    {/* Animated Underline */}
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : isGrading ? (
          <LoadingBlock
            title="Đang chấm điểm bài viết..."
            description="AI đang phân tích bài làm của bạn dựa trên 4 tiêu chí IELTS. Vui lòng đợi trong giây lát."
            variant="block"
            size="md"
            className="py-12 min-h-0"
          />
        ) : (
          <EmptyState
            icon={CheckCircle2}
            title={
              attempt.status === "SUBMITTED"
                ? "Bài làm đang chờ chấm"
                : "Chưa có kết quả chấm"
            }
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
  isGrading,
}: AttemptContentCardProps) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden bg-gradient-to-b from-primary/30 to-primary/10 rounded-3xl shadow-none border-0">
        <CardContent className="p-4 sm:p-6 space-y-6">
          <ScoreSummary attempt={attempt} isGrading={isGrading} />
          <WritingContent attempt={attempt} wordCount={wordCount} />
        </CardContent>
      </Card>
    </div>
  );
}
