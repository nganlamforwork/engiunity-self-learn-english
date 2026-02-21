"use client";

import { AlertCircle, FileText, MessageSquare } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { WritingAttempt } from "@/types/writing";
import { COLOR_MAP, SEGMENT_COLORS } from "./constants";
import { segmentText } from "./utils";

interface WritingContentProps {
  attempt: WritingAttempt;
  wordCount: number;
}

export function WritingContent({
  attempt,
  wordCount,
}: WritingContentProps) {
  const grading = attempt.gradingContent;
  const segments = segmentText(attempt.content || "", grading?.segmentFeedback || []);
  const segmentFeedback = grading?.segmentFeedback || [];

  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background overflow-hidden">
      <CardContent className="p-0 min-h-[400px]">
        {/* Simple split layout using grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
          {/* Left Column (7/12): Writing with Highlights */}
          <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary font-bold text-lg">
                <FileText size={16} />
                Bài làm của bạn
              </div>
              <Badge variant="info" mode="subtle">
                {wordCount} từ
              </Badge>
            </div>

            <div className="text-foreground leading-relaxed whitespace-pre-wrap font-normal text-lg">
              {segments.length > 0 ? (
                segments.map((seg, i) => {
                  if (!seg.feedback) return <span key={i}>{seg.text}</span>;

                  const colorKey = SEGMENT_COLORS[seg.feedback.type] || "primary";
                  const theme = COLOR_MAP[colorKey];

                  return (
                    <span 
                      key={i} 
                      className={`relative inline-block px-1 rounded-md ${theme.bgSubtle} border-b-2 border-${colorKey} group/segment cursor-help transition-all duration-200 hover:brightness-95`}
                    >
                      {seg.text}
                      <sup className={`ml-0.5 px-1 rounded-full text-[10px] font-bold ${theme.bg} ${theme.textForeground} select-none`}>
                        {seg.index}
                      </sup>
                    </span>
                  );
                })
              ) : (
                <EmptyState
                  icon={AlertCircle}
                  title="Chưa có nội dung"
                  description="Nội dung bài viết hiện đang trống."
                  variant="ghost"
                  className="py-12"
                />
              )}
            </div>
          </div>

          {/* Right Column (5/12): Detailed Segment Feedback */}
          <div className="lg:col-span-5 bg-muted/30 p-4 sm:p-6">
            <div className="sticky top-6 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-foreground font-bold text-lg">
                <MessageSquare size={16} className="text-muted-foreground" />
                Phân tích chi tiết
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {segmentFeedback.length > 0 ? (
                  segmentFeedback.map((f, idx) => {
                    const colorKey = SEGMENT_COLORS[f.type] || "primary";
                    const theme = COLOR_MAP[colorKey];

                    return (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-xl border border-border shadow-sm transition-all duration-300 hover:shadow-md ${theme.bgSubtle}/50`}
                      >
                        <div className="flex items-start gap-3">
                          <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${theme.bg} ${theme.textForeground}`}>
                            {idx + 1}
                          </span>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center justify-between">
                              <Badge 
                                variant={colorKey === "destructive" ? "destructive" : colorKey as any} 
                                mode="subtle" 
                                className="text-[10px] uppercase font-bold tracking-wider"
                              >
                                {f.type}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium text-foreground leading-snug">
                              {f.message}
                            </p>
                            {f.suggestion && (
                              <div className="bg-background/80 p-3 rounded-lg border border-border/50 space-y-1">
                                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">Gợi ý chỉnh sửa</p>
                                <p className="text-sm border-l-2 border-primary/30 pl-2">
                                  {f.suggestion}
                                </p>
                              </div>
                            )}
                            {f.sampleSentence && (
                              <div className="pt-1">
                                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight mb-1 italic">Vạch đích (Sample)</p>
                                <p className="text-sm text-secondary-foreground font-medium italic">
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
        </div>
      </CardContent>
    </Card>
  );
}
