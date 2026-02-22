"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown, XCircle } from "lucide-react";
import { useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { cn } from "@/lib/utils";
import { WritingAttempt } from "@/types/writing";
import {
  COLOR_MAP,
  CRITERIA_COLORS,
  CRITERIA_LABELS,
  CRITERIA_LABELS_VN
} from "./constants";

interface ScoreSummaryProps {
  attempt: WritingAttempt;
  isGrading?: boolean;
}

export function ScoreSummary({
  attempt,
  isGrading,
}: ScoreSummaryProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const grading = attempt.gradingContent;
  const criteria = grading?.criteria || {};
 
  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background">
      <CardContent className="p-4 sm:p-6">
        {attempt.status === "GRADED" ? (
          <div className="flex flex-col md:flex-row items-center">
            {/* Main Band Score - Styled as a stable 1:1 Square Box */}
            <div className="w-48 aspect-square shrink-0 flex flex-col items-center justify-center text-center">
              <span className="text-8xl font-black text-primary leading-none">
                {grading?.overallBand?.toFixed(1) || "0.0"}
              </span>
              <span className="text-lg font-bold text-muted-foreground mt-4">
                Overall Band
              </span>
            </div>
 
            {/* Criteria Grid - occupies remaining space consistently */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
              {Object.entries(criteria).map(([key, item]) => {
                const isExpanded = expandedKey === key;
                const colorKey = CRITERIA_COLORS[key] || "primary";
                const theme = COLOR_MAP[colorKey];

                return (
                  <div
                    key={key}
                    className={`group flex flex-col gap-2 p-3 rounded-2xl transition-all duration-300 cursor-pointer ${
                      isExpanded ? `${theme.bgSubtle} sm:col-span-2` : theme.hoverBgSubtle
                    }`}
                    onClick={() => setExpandedKey(isExpanded ? null : key)}
                  >
                    <div className="flex items-center gap-4 w-full">
                      {/* Score Square - Solid on hover or expanded */}
                      <div className={`w-16 h-16 aspect-square shrink-0 flex items-center justify-center rounded-xl shadow-sm transition-all duration-300 ${
                        isExpanded 
                          ? `${theme.bg} ${theme.textForeground} shadow-md -translate-y-0.5` 
                          : `${theme.bgSubtle} ${theme.text} ${theme.groupHoverBg} ${theme.groupHoverTextForeground} group-hover:shadow-md group-hover:-translate-y-0.5`
                      }`}>
                        <span className="text-2xl font-bold">
                          {item.score?.toFixed(1) || "0.0"}
                        </span>
                      </div>
                      
                      {/* Criterion Label & Chevron - flex-1 pushes chevron to far right */}
                      <div className="flex-1 flex items-center justify-between gap-4 min-h-[64px]">
                        <div className="flex flex-col">
                          <div className="relative pb-1 inline-block w-fit">
                            <span className={`text-lg font-semibold transition-colors leading-tight ${
                              isExpanded ? theme.text : `text-foreground ${theme.groupHoverText}`
                            }`}>
                                {CRITERIA_LABELS[key] || key}
                            </span>
                            {/* Animated Underline - Applied specifically to the text width only */}
                            <div className={cn(
                              "absolute bottom-0 left-0 h-0.5 transition-all duration-300",
                              theme.bg,
                              isExpanded ? "w-full" : "w-0 group-hover:w-full"
                            )} />
                          </div>
                          
                          {/* Vietnamese Label - Only shown when expanded */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="text-xs text-muted-foreground font-medium mt-1 italic overflow-hidden"
                              >
                                {CRITERIA_LABELS_VN[key] || ""}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        
                        <ChevronDown 
                          size={18} 
                          className={`text-muted-foreground transition-transform duration-300 shrink-0 ${isExpanded ? `rotate-180 ${theme.text}` : theme.groupHoverText}`} 
                        />
                      </div>
                    </div>

                    {/* Animated Feedback Details */}
                    <AnimatePresence mode="wait">
                      {isExpanded && (
                        <motion.div
                          key={`${key}-feedback-expanded`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "circOut" }}
                          className="overflow-hidden w-full"
                        >
                          <ul className={`list-disc list-outside pl-5 space-y-2 ${theme.marker}`}>
                            {(item.feedback || []).length > 0 ? (
                              item.feedback.map((bullet, idx) => (
                                <li key={idx} className="text-sm text-secondary-foreground leading-relaxed">
                                  {bullet}
                                </li>
                              ))
                            ) : (
                              <li className="text-sm text-muted-foreground italic list-none">
                                Không có chi tiết đánh giá cho tiêu chí này.
                              </li>
                            )}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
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
            icon={attempt.status === "ABANDONED" ? XCircle : CheckCircle2}
            title={
              attempt.status === "SUBMITTED"
                ? "Bài làm đang chờ chấm"
                : attempt.status === "ABANDONED"
                ? "Lượt làm bài đã bị hủy"
                : "Chưa có kết quả chấm"
            }
            description={
              attempt.status === "SUBMITTED"
                ? "Vui lòng nhấn nút 'Chấm ngay' phía trên để nhận đánh giá chi tiết từ AI."
                : attempt.status === "ABANDONED"
                ? "Vì bạn đã xác nhận bỏ cuộc, AI sẽ không thực hiện phân tích hay chấm điểm cho lượt này."
                : "Bạn chưa hoàn thành và nộp bài để có thể nhận được kết quả chấm."
            }
            variant="ghost"
            className="py-6"
            iconClassName={attempt.status === "ABANDONED" ? "bg-destructive-subtle text-destructive" : undefined}
          />
        )}
      </CardContent>
    </Card>
  );
}
