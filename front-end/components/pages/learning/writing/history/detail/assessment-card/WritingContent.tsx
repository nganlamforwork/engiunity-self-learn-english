"use client";

import { FileText, MessageSquare, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { WritingAttempt } from "@/types/writing";
import { CATEGORY_COLORS, COLOR_MAP } from "./constants";
import { segmentText } from "./utils";

interface WritingContentProps {
  attempt: WritingAttempt;
  wordCount: number;
  isGrading?: boolean;
}

export function WritingContent({
  attempt,
  wordCount,
  isGrading,
}: WritingContentProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const feedbackRefs = useRef<(HTMLDivElement | null)[]>([]);

  const grading = attempt.gradingContent;
  const segments = segmentText(attempt.content || "", grading?.segmentFeedback || []);
  const segmentFeedback = grading?.segmentFeedback || [];
  const isGraded = attempt.status === "GRADED";
  const hasContent = !!attempt.content?.trim();
  const showAnalysis = isGraded;

  useEffect(() => {
    if (hoveredIndex !== null) {
      // Find the actual array index of the feedback item that matches hoveredIndex
      const feedbackArrayIndex = segmentFeedback.findIndex((f, idx) => (idx + 1) === hoveredIndex);
      if (feedbackArrayIndex !== -1 && feedbackRefs.current[feedbackArrayIndex]) {
        feedbackRefs.current[feedbackArrayIndex]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [hoveredIndex, segmentFeedback]);

  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background overflow-hidden">
      <CardContent className="p-4 sm:p-6 min-h-[400px]">
        {/* Simple split layout using grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 h-full gap-4 sm:gap-6">
          {/* Left Column (7/12 or 12/12): Writing with Highlights */}
          <div className={cn(
            "flex flex-col gap-4 transition-all duration-500",
            showAnalysis ? "lg:col-span-7" : "lg:col-span-12"
          )}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary font-bold text-lg">
                <FileText size={16} />
                Bài làm của bạn
              </div>
              <Badge variant="info" mode="subtle">
                {wordCount} từ
              </Badge>
            </div>

            <div className="text-foreground leading-10 whitespace-pre-wrap font-normal text-lg text-justify flex-1">
              {isGrading ? (
                <div className="flex flex-col gap-4 py-8">
                  <div className="h-6 bg-muted animate-pulse rounded-md w-full" />
                  <div className="h-6 bg-muted animate-pulse rounded-md w-11/12" />
                  <div className="h-6 bg-muted animate-pulse rounded-md w-full" />
                  <div className="h-6 bg-muted animate-pulse rounded-md w-10/12" />
                  <div className="h-6 bg-muted animate-pulse rounded-md w-full" />
                </div>
              ) : hasContent ? (
                segments.map((seg, i) => {
                  if (!seg.feedback) return <span key={i}>{seg.text}</span>;

                  // Backward compatibility for old records with only 'type'
                  const category = seg.feedback.category || (seg.feedback as any).type || "UNKNOWN";
                  const colorKey = CATEGORY_COLORS[category] || "primary";
                  const theme = COLOR_MAP[colorKey] || COLOR_MAP.primary;

                  return (
                    <span 
                      key={i} 
                      className={cn(
                        "relative inline box-decoration-clone px-1 py-0.5 rounded-md border-b-2 group/segment cursor-help transition-all duration-200",
                        theme.bgSubtle,
                        `border-${colorKey}`,
                        hoveredIndex === seg.index ? 'brightness-95 bg-opacity-80' : 'hover:brightness-95'
                      )}
                      onMouseEnter={() => setHoveredIndex(seg.index || null)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      {seg.text}
                      <sup className={cn(
                        "ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold select-none",
                        theme.bg,
                        theme.textForeground
                      )}>
                        {seg.index}
                      </sup>
                    </span>
                  );
                })
              ) : (
                <EmptyState
                  icon={attempt.status === "ABANDONED" ? XCircle : FileText}
                  title={
                    attempt.status === "SUBMITTED"
                      ? "Bài làm đang chờ chấm"
                      : attempt.status === "ABANDONED"
                      ? "Lượt làm bài đã bị hủy"
                      : "Chưa có nội dung bài làm"
                  }
                  description={
                    attempt.status === "SUBMITTED"
                      ? "Vui lòng nhấn nút 'Chấm ngay' phía trên để nhận đánh giá chi tiết từ AI."
                      : attempt.status === "ABANDONED"
                      ? "Vì bạn đã xác nhận bỏ cuộc, AI sẽ không thực hiện phân tích hay chấm điểm cho lượt này."
                      : "Nội dung bài viết hiện đang trống. Có thể bạn chưa bắt đầu làm bài hoặc bài làm chưa được lưu."
                  }
                  variant="ghost"
                  className="py-12"
                  iconClassName={attempt.status === "ABANDONED" ? "bg-destructive-subtle text-destructive" : undefined}
                />
              )}
            </div>
          </div>

          {/* Right Column (5/12): Detailed Segment Feedback */}
          {showAnalysis && (
            <div className="lg:col-span-5 relative animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex flex-col gap-4 lg:absolute lg:inset-0">
                <div className="flex items-center gap-2 font-bold text-lg text-primary flex-shrink-0">
                  <MessageSquare size={16} />
                  Phân tích chi tiết
                </div>

                <div className="space-y-4 pr-2 overflow-y-auto flex-1 min-h-0 custom-scrollbar pb-2">
                  {segmentFeedback.length > 0 ? (
                    segmentFeedback.map((f, idx) => {
                      // Backward compatibility for old records with only 'type'
                      const category = f.category || (f as any).type || "UNKNOWN";
                      const criterion = f.criterion || (f as any).type || "UNKNOWN";
                      
                      const colorKey = CATEGORY_COLORS[category] || "primary";
                      const theme = COLOR_MAP[colorKey] || COLOR_MAP.primary;

                      const isHovered = hoveredIndex === (idx + 1);

                      return (
                        <div 
                          key={idx} 
                          ref={(el) => {
                            feedbackRefs.current[idx] = el;
                          }}
                          className={cn(
                            "p-4 rounded-xl border-2 transition-all duration-300",
                            isHovered ? [`border-${colorKey}`, "shadow-sm", theme.bgSubtle] : "border-border"
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${theme.bg} ${theme.textForeground}`}>
                              {idx + 1}
                            </span>
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={colorKey === "destructive" ? "destructive" : colorKey as any} 
                                  mode="subtle" 
                                  size="sm"
                                >
                                  {category}
                                </Badge>
                                <Badge variant="secondary" size="sm">
                                  {criterion.replace('_', ' ')}
                                </Badge>
                              </div>
                              <div className="space-y-1">
                                  <p className={`text-sm font-semibold italic ${theme.text}`}>Nhận xét</p>
                                  <p className="text-sm text-secondary-foreground">
                                {f.message}
                                  </p>
                                </div>
                              {f.suggestion && f.suggestion.trim() !== "" && (
                                <div className="space-y-1">
                                  <p className={`text-sm font-semibold italic ${theme.text}`}>Gợi ý chỉnh sửa</p>
                                  <p className="text-sm text-secondary-foreground">
                                    {f.suggestion}
                                  </p>
                                </div>
                              )}
                              {f.sampleSentence && f.sampleSentence.trim() !== "" && (
                                <div className="space-y-1">
                                  <p className={`text-sm font-semibold italic ${theme.text}`}>Sample</p>
                                  <p className="text-sm text-secondary-foreground">
                                    "{f.sampleSentence}"
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-sm text-muted-foreground text-center py-12 italic">
                      Không có phân tích chi tiết cho các đoạn văn cụ thể.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
