"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SourceBadge } from "@/components/ui/source-badge";
import { useAttemptsByTask } from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { WRITING_TASK_SOURCE_BADGE } from "@/lib/constants/writing-source-badges";
import { format } from "date-fns";
import { ArrowLeft, Clock, Loader2, PenLine, Plus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

// Existing dialogs we can reuse on the page
import { PracticeModeDialog } from "@/components/pages/learning/writing/mock-test/PracticeModeDialog";
import { ResumeAttemptAlertDialog } from "@/components/pages/learning/writing/mock-test/ResumeAttemptAlertDialog";

export default function TaskAttemptHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const taskId = resolvedParams.id;
  
  const { data: task, isLoading: isTaskLoading } = useWritingTask(taskId);
  const { data: attempts, isLoading: isAttemptsLoading } = useAttemptsByTask(taskId);

  const [showPracticeMode, setShowPracticeMode] = useState(false);
  const [showResumeAlert, setShowResumeAlert] = useState(false);

  const activeAttemptId = attempts?.find(a => a.status === "IN_PROGRESS")?.id;

  const handleStartPractice = () => {
    if (activeAttemptId) {
      setShowResumeAlert(true);
    } else {
      setShowPracticeMode(true);
    }
  };

  const handleAction = (attemptId: string, status: string) => {
    if (status === "IN_PROGRESS") {
      router.push(`/learning/writing/practice/${attemptId}`);
    } else {
      router.push(`/learning/writing/result/${attemptId}`);
    }
  };

  if (isTaskLoading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex h-[calc(100vh-200px)] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Không tìm thấy thông tin đề bài.</p>
        <Button variant="outline" onClick={() => router.push("/learning/writing/test")} startIcon={<ArrowLeft />}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const sourceInfo = WRITING_TASK_SOURCE_BADGE[task.source];

  return (
    <div className="flex flex-col h-full bg-background space-y-6">
      <PageHeader 
        title="Chi tiết & Lịch sử làm bài" 
        description="Xem lại các lần làm bài trước đây hoặc bắt đầu một lượt luyện tập mới"
        backHref="/learning/writing/test"
      >
        <Button onClick={handleStartPractice} startIcon={<Plus size={16} />}>
          Làm bài viết mới
        </Button>
      </PageHeader>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* Left Column: Task Preview */}
        <div className="flex flex-col gap-4">
          <Card className="h-full border-border/50 shadow-sm">
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex justify-between items-start gap-4">
                <CardTitle className="leading-tight text-lg">
                  {task.name || "Đề bài viết hệ thống"}
                </CardTitle>
                <SourceBadge 
                  variant={sourceInfo.variant} 
                  label={task.sourceLabel || sourceInfo.label} 
                  size="sm" 
                  showIcon={true} 
                  className="shrink-0"
                />
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold mt-2">
                <span className="px-2 py-1 rounded bg-secondary/50 text-secondary-foreground border border-border/40">
                  {task.taskType === "TASK_1" ? "Task 1" : "Task 2"}
                </span>
                <span className="px-2 py-1 rounded bg-secondary/50 text-secondary-foreground border border-border/40">
                  {task.taskSubtype?.replace(/_/g, " ")}
                </span>
                {task.difficulty && (
                  <span className="px-2 py-1 rounded bg-secondary/50 text-secondary-foreground border border-border/40">
                    {task.difficulty === "EASY" ? "Dễ" : task.difficulty === "MEDIUM" ? "Trung bình" : "Khó"}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[600px] p-6 lg:h-[calc(100vh-320px)]">
                {task.illustrationImageUrl && (
                  <div className="mb-6 rounded-xl overflow-hidden border border-border/50 bg-secondary/10 flex justify-center">
                    <div className="relative w-full max-w-md aspect-[4/3]">
                      <Image
                        src={task.illustrationImageUrl}
                        alt="Task illustration"
                        fill
                        className="object-contain p-2"
                        sizes="(max-width: 768px) 100vw, 400px"
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Chủ đề</h4>
                    <p className="font-medium">{task.topic}</p>
                    {task.subtopic && <p className="text-sm mt-1 text-muted-foreground opacity-80">{task.subtopic}</p>}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Nội dung đề</h4>
                    <div 
                      className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: task.body }}
                    />
                  </div>
                  {task.notes && (
                    <div className="pt-4 border-t border-border/50">
                      <h4 className="text-sm font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Ghi chú thêm</h4>
                      <p className="text-sm italic text-muted-foreground/80">{task.notes}</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Attempt History */}
        <div className="flex flex-col gap-4">
          <Card className="h-full border-border/50 shadow-sm flex flex-col">
            <CardHeader className="pb-3 border-b border-border/50 shrink-0">
              <CardTitle className="text-lg">Danh sách lượt làm bài</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden">
              <ScrollArea className="h-[600px] lg:h-[calc(100vh-320px)] p-6">
                {isAttemptsLoading ? (
                  <div className="flex justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : attempts && attempts.length > 0 ? (
                  <div className="space-y-3">
                    {attempts.sort((a, b) => b.startedAt - a.startedAt).map((attempt) => (
                      <div 
                        key={attempt.id} 
                        className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-secondary/50 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="flex gap-2 items-center">
                            <span className="font-semibold text-sm">
                              {format(new Date(attempt.startedAt), "dd/MM/yyyy HH:mm")}
                            </span>
                            {attempt.status === "IN_PROGRESS" && (
                              <Badge variant="warning" className="text-[10px] px-1.5 py-0 h-4">Dang dở</Badge>
                            )}
                            {attempt.status === "SUBMITTED" && (
                              <Badge variant="info" className="text-[10px] px-1.5 py-0 h-4">Chờ chấm</Badge>
                            )}
                            {attempt.status === "GRADED" && (
                              <Badge variant="success" className="text-[10px] px-1.5 py-0 h-4">Hoàn thành</Badge>
                            )}
                            {attempt.status === "ABANDONED" && (
                              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4">Bỏ cuộc</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <PenLine size={12} />
                              {attempt.practiceMode === "MOCK_TEST" ? "Thi thử" : "Luyện tập"}
                            </span>
                            {attempt.timeSpentSeconds != null && (
                              <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {Math.floor(attempt.timeSpentSeconds / 60)} phút {(attempt.timeSpentSeconds % 60).toString().padStart(2, '0')} giây
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <Button 
                            variant={attempt.status === "IN_PROGRESS" ? "default" : "secondary"} 
                            size="sm"
                            onClick={() => handleAction(attempt.id, attempt.status)}
                          >
                            {attempt.status === "IN_PROGRESS" ? "Tiếp tục" : "Xem lại"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-8 text-muted-foreground text-sm gap-4">
                    <div className="p-4 bg-secondary/50 rounded-full">
                      <Clock size={32} className="opacity-50" />
                    </div>
                    <span>Bạn chưa có lượt làm bài nào cho đề tài này.</span>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      <PracticeModeDialog
        taskId={taskId}
        open={showPracticeMode}
        onOpenChange={setShowPracticeMode}
        onShowPreview={() => {
          setShowPracticeMode(false);
          // Preview is already on the left side, so we don't need a separate preview dialog here
        }}
      />

      <ResumeAttemptAlertDialog
        taskId={taskId}
        inProgressAttemptId={activeAttemptId || ""}
        open={showResumeAlert}
        onOpenChange={setShowResumeAlert}
        onStartNew={() => setShowPracticeMode(true)}
      />
    </div>
  );
}
