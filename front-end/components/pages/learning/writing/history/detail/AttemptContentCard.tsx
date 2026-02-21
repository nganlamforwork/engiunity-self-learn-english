"use client";
 
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { WritingAttempt } from "@/types/writing";
import { AlertCircle, CheckCircle2, ChevronDown, FileText } from "lucide-react";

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

const CRITERIA_LABELS_VN: Record<string, string> = {
  taskAchievement: "Khả năng hoàn thành yêu cầu đề bài",
  taskResponse: "Khả năng trả lời yêu cầu đề bài",
  coherenceCohesion: "Tính mạch lạc và gắn kết của bài viết",
  lexicalResource: "Khả năng sử dụng vốn từ vựng",
  grammaticalRange: "Độ chính xác và đa dạng ngữ pháp",
};

const CRITERIA_COLORS: Record<string, string> = {
  taskAchievement: "info",
  taskResponse: "info",
  coherenceCohesion: "purple",
  lexicalResource: "orange",
  grammaticalRange: "success",
};

const COLOR_MAP: Record<string, {
  bg: string;
  bgSubtle: string;
  text: string;
  textForeground: string;
  hoverBgSubtle: string;
  groupHoverBg: string;
  groupHoverText: string;
  groupHoverTextForeground: string;
  marker: string;
}> = {
  info: {
    bg: "bg-info",
    bgSubtle: "bg-info-subtle",
    text: "text-info",
    textForeground: "text-info-foreground",
    hoverBgSubtle: "hover:bg-info-subtle",
    groupHoverBg: "group-hover:bg-info",
    groupHoverText: "group-hover:text-info",
    groupHoverTextForeground: "group-hover:text-info-foreground",
    marker: "marker:text-info",
  },
  purple: {
    bg: "bg-purple",
    bgSubtle: "bg-purple-subtle",
    text: "text-purple",
    textForeground: "text-purple-foreground",
    hoverBgSubtle: "hover:bg-purple-subtle",
    groupHoverBg: "group-hover:bg-purple",
    groupHoverText: "group-hover:text-purple",
    groupHoverTextForeground: "group-hover:text-purple-foreground",
    marker: "marker:text-purple",
  },
  orange: {
    bg: "bg-orange",
    bgSubtle: "bg-orange-subtle",
    text: "text-orange",
    textForeground: "text-orange-foreground",
    hoverBgSubtle: "hover:bg-orange-subtle",
    groupHoverBg: "group-hover:bg-orange",
    groupHoverText: "group-hover:text-orange",
    groupHoverTextForeground: "group-hover:text-orange-foreground",
    marker: "marker:text-orange",
  },
  success: {
    bg: "bg-success",
    bgSubtle: "bg-success-subtle",
    text: "text-success",
    textForeground: "text-success-foreground",
    hoverBgSubtle: "hover:bg-success-subtle",
    groupHoverBg: "group-hover:bg-success",
    groupHoverText: "group-hover:text-success",
    groupHoverTextForeground: "group-hover:text-success-foreground",
    marker: "marker:text-success",
  },
  primary: {
    bg: "bg-primary",
    bgSubtle: "bg-primary-subtle",
    text: "text-primary",
    textForeground: "text-primary-foreground",
    hoverBgSubtle: "hover:bg-primary-subtle",
    groupHoverBg: "group-hover:bg-primary",
    groupHoverText: "group-hover:text-primary",
    groupHoverTextForeground: "group-hover:text-primary-foreground",
    marker: "marker:text-primary",
  }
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
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const grading = attempt.gradingContent;
  const criteria = grading?.criteria || {};
 
  return (
    <Card className="shadow-none rounded-2xl border-0 bg-background">
      <CardContent className="p-4 sm:p-6">
        {attempt.status === "GRADED" ? (
          <div className="flex flex-col md:flex-row items-center">
            {/* Main Band Score - Styled as a stable 1:1 Square Box */}
            <div className="w-[200px] aspect-square shrink-0 flex flex-col items-center justify-center text-center">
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
                            <div className={`absolute bottom-0 left-0 h-[2px] ${theme.bg} transition-all duration-300 ${
                              isExpanded ? "w-full" : `w-0 group-hover:w-full`
                            }`} />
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
                            {item.feedback?.length > 0 ? (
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
