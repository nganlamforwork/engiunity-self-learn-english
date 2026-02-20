"use client";

import { WritingPracticeHeader } from "@/components/pages/learning/writing/practice/WritingPracticeHeader";
import { WritingPracticeWorkspace } from "@/components/pages/learning/writing/practice/WritingPracticeWorkspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { useBeginWritingAttempt, useSubmitWritingAttempt, useWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { useTimer } from "@/hooks/use-timer";
import { countWords, getWordCountStatus } from "@/lib/writing-utils";
import { WritingAttemptSubmitRequest } from "@/types/writing";
import { AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function WritingPracticePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const taskId = params.id as string;
  const attemptId = searchParams.get("attemptId");
  const modeParam = searchParams.get("mode")?.toUpperCase() || "PRACTICE";
  const mode = modeParam === "MOCK" ? "MOCK_TEST" : "PRACTICE";

  const { data: task, isLoading: taskLoading } = useWritingTask(taskId);
  const { data: attempt, isLoading: attemptLoading } = useWritingAttempt(attemptId);
  const { mutate: beginAttempt, isPending: isStarting } = useBeginWritingAttempt();
  const { mutate: submitAttempt, isPending: isSubmitting } = useSubmitWritingAttempt();

  const [content, setContent] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [highlightStart, setHighlightStart] = useState(false);

  // Initialize content from attempt if available
  useEffect(() => {
    if (attempt?.content) {
      setContent(attempt.content);
    }
  }, [attempt]);

  // Timer logic
  const initialTime = mode === "MOCK_TEST" 
    ? (task?.taskType === "TASK_1" ? 20 * 60 : 40 * 60)
    : 0;

  const { seconds, isRunning, start, pause, formatTime } = useTimer({
    initialSeconds: initialTime,
    mode: mode === "MOCK_TEST" ? "countdown" : "countup",
    onFinish: () => {
      if (mode === "MOCK_TEST") {
        handleAutoSubmit();
      }
    },
    autoStart: false
  });

  const handleStart = useCallback(() => {
    if (!attemptId) return;
    
    beginAttempt(attemptId, {
      onSuccess: () => {
        setHasStarted(true);
        start();
      }
    });
  }, [attemptId, beginAttempt, start]);

  const handleDisabledClick = useCallback(() => {
    setHighlightStart(true);
    setTimeout(() => setHighlightStart(false), 1500);
  }, []);

  const handleAutoSubmit = useCallback(() => {
    setShowSubmitDialog(true);
    const body: WritingAttemptSubmitRequest = {
      content,
      timeSpentSeconds: mode === "MOCK_TEST" ? initialTime : seconds
    };
    submitAttempt({ id: attemptId!, body }, {
      onSuccess: () => setSubmitSuccess(true),
    });
  }, [content, attemptId, mode, initialTime, seconds, submitAttempt]);

  const handleSubmit = () => {
    setShowSubmitDialog(true);
    const body: WritingAttemptSubmitRequest = {
      content,
      timeSpentSeconds: mode === "MOCK_TEST" ? (initialTime - seconds) : seconds
    };
    submitAttempt({ id: attemptId!, body }, {
      onSuccess: () => setSubmitSuccess(true),
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  if (taskLoading || attemptLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!task || !attempt) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background gap-4">
        <AlertTriangle className="w-16 h-16 text-muted-foreground" />
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Không tìm thấy bài làm</h2>
          <p className="text-muted-foreground max-w-sm">
            Bài viết này không tồn tại hoặc bạn không có quyền truy cập. Vui lòng kiểm tra lại.
          </p>
        </div>
        <Button onClick={() => router.push("/learning/writing")} variant="default" className="mt-4">
          Quay lại danh sách bài tập
        </Button>
      </div>
    );
  }

  const wordCount = countWords(content);
  const targetWords = task.taskType === "TASK_1" ? 150 : 250;
  const wordCountStatus = getWordCountStatus(wordCount, targetWords);

  return (
    <div className="h-screen flex flex-col bg-background">
      <WritingPracticeHeader
        timerText={formatTime()}
        isRunning={isRunning}
        mode={mode as any}
        hasStarted={hasStarted}
        onStart={handleStart}
        onPauseResume={isRunning ? pause : start}
        onSubmit={handleSubmit}
        onFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        isSubmitting={isSubmitting}
        isStarting={isStarting}
        highlightStart={highlightStart}
      />

      <WritingPracticeWorkspace
        task={task}
        content={content}
        onContentChange={setContent}
        wordCount={wordCount}
        wordCountStatus={wordCountStatus}
        disabled={!hasStarted}
        onDisabledClick={handleDisabledClick}
      />

      {/* Submission Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={isSubmitting ? undefined : setShowSubmitDialog}>
        <DialogContent className="sm:max-w-[420px] text-center">
          <DialogHeader>
            <DialogTitle className="flex justify-center">
              {isSubmitting ? (
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
              ) : submitSuccess ? (
                <CheckCircle className="w-12 h-12 text-success" />
              ) : (
                <AlertTriangle className="w-12 h-12 text-destructive" />
              )}
            </DialogTitle>
            <DialogTitle className="text-xl">
              {isSubmitting ? "Đang nộp bài..." : submitSuccess ? "Nộp bài thành công!" : "Lỗi khi nộp bài"}
            </DialogTitle>
            <DialogDescription>
              {isSubmitting 
                ? "Hệ thống đang lưu lại bài viết của bạn. Vui lòng không tắt trình duyệt."
                : submitSuccess 
                ? "Bài viết của bạn đã được gửi. Bạn có thể xem kết quả ngay bây giờ."
                : "Đã xảy ra lỗi trong quá trình kết nối. Vui lòng thử nộp lại."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="sm:justify-center mt-4">
            {submitSuccess ? (
              <Button 
                onClick={() => router.push(`/learning/writing/result/${attemptId}`)}
                className="font-bold px-8"
              >
                Xem kết quả
              </Button>
            ) : !isSubmitting && (
              <Button onClick={handleSubmit} className="font-bold px-8">
                Thử nộp lại
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
