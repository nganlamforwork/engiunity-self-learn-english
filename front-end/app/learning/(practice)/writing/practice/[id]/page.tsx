"use client";

import { WritingPracticeHeader } from "@/components/pages/learning/writing/practice/WritingPracticeHeader";
import { WritingPracticeWorkspace } from "@/components/pages/learning/writing/practice/WritingPracticeWorkspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { useAbandonWritingAttempt, useBeginWritingAttempt, useGradeWritingAttempt, useSubmitWritingAttempt, useWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { useWritingTask } from "@/hooks/features/use-writing-tasks";
import { useTimer } from "@/hooks/use-timer";
import { countWords, getWordCountStatus } from "@/lib/writing-utils";
import { WritingAttemptSubmitRequest } from "@/types/writing";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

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
  const { mutate: abandonAttempt, isPending: isAbandoning } = useAbandonWritingAttempt();
  const { mutate: gradeAttempt, isPending: isGrading } = useGradeWritingAttempt();

  const [content, setContent] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showAbandonDialog, setShowAbandonDialog] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [highlightStart, setHighlightStart] = useState(false);
  const isInitialized = useRef(false);

  // Timer logic
  const initialTime = mode === "MOCK_TEST" 
    ? (task?.taskType === "TASK_1" ? 20 * 60 : 40 * 60) // 20 minutes for task 1, 40 minutes for task 2
    : 0;

  const { seconds, isRunning, start, pause, reset, formatTime } = useTimer({
    initialSeconds: initialTime,
    mode: mode === "MOCK_TEST" ? "countdown" : "countup",
    onFinish: () => {
      if (mode === "MOCK_TEST") {
        handleAutoSubmit();
      }
    },
    autoStart: false
  });

  // Initialize content and start state from attempt if available
  useEffect(() => {
    if (attempt && task && !isInitialized.current) {
      isInitialized.current = true;
      if (attempt.content) {
        setContent(attempt.content);
      }
      
      if (attempt.status === "IN_PROGRESS") {
        setHasStarted(true);
        // Calculate elapsed time based on startedAt
        const elapsedSeconds = attempt.startedAt 
          ? Math.floor((Date.now() - attempt.startedAt) / 1000) 
          : 0;
        
        let newSeconds = initialTime;
        if (mode === "MOCK_TEST") {
            newSeconds = Math.max(0, initialTime - elapsedSeconds);
        } else {
            newSeconds = elapsedSeconds;
        }
        
        reset(newSeconds);
        start();
      }
    }
  }, [attempt, task, initialTime, mode, reset, start]);

  // Tab close prevention
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Only warn if the attempt has started and hasn't been submitted successfully
      if (hasStarted && !submitSuccess) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasStarted, submitSuccess]);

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

  const handleGradeAndRedirect = () => {
    if (!attemptId) return;
    gradeAttempt(attemptId, {
      onSuccess: () => {
        router.push(`/learning/writing/task/${taskId}/history/${attemptId}`);
      }
    });
  };

  const handleAbandon = () => {
    if (!attemptId) return;
    abandonAttempt(attemptId, {
      onSuccess: () => {
        router.push("/learning/writing");
      }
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
        onAbandon={() => setShowAbandonDialog(true)}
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
        disabled={!hasStarted || !isRunning || isSubmitting}
        onDisabledClick={handleDisabledClick}
        hasStarted={hasStarted}
        isPaused={hasStarted && !isRunning}
      />

      {/* Submission Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={isSubmitting ? undefined : setShowSubmitDialog} >
        <DialogContent variant="success">
          <DialogHeader className="border-0">
            <DialogTitle className="text-xl">
              {isSubmitting ? "Đang nộp bài..." : submitSuccess ? "Nộp bài thành công!" : "Lỗi khi nộp bài"}
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
              {isSubmitting 
                ? "Hệ thống đang lưu lại bài viết của bạn. Vui lòng không tắt trình duyệt."
                : submitSuccess 
                ? "Bài viết của bạn đã được nộp thành công, tuy nhiên bài của bạn chưa được AI chấm điểm. Bạn có muốn chấm điểm luôn không?"
                : "Đã xảy ra lỗi trong quá trình kết nối. Vui lòng thử nộp lại."}
          </DialogBody>
          <DialogFooter className="border-0">
            <Button
              variant="outline" 
              disabled={isSubmitting}
              onClick={() => {
                window.close();
                router.push("/learning/writing");
              }}
            >
              Để sau
            </Button>
            {submitSuccess ? (
              <Button 
                onClick={handleGradeAndRedirect}
                className="font-bold px-8"
                variant="success"
                isLoading={isGrading}
              >
                Chấm và xem kết quả
              </Button>
            ) : !isSubmitting && (
              <Button onClick={handleSubmit} className="font-bold px-8">
                Thử nộp lại
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Abandon Profile Dialog */}
      <Dialog open={showAbandonDialog} onOpenChange={isAbandoning ? undefined : setShowAbandonDialog}>
        <DialogContent variant="error">
          <DialogHeader className="flex flex-row items-center gap-2 border-0">
            <DialogTitle className="text-xl text-destructive">
              Xác nhận bỏ cuộc
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
            Bạn có chắc chắn muốn bỏ cuộc không? Nếu bỏ cuộc, bài làm hiện tại của bạn sẽ bị hủy bỏ và trạng thái được tính là <b>Thất bại</b>. Bạn không thể quay lại làm tiếp bài này một cách liền mạch!
          </DialogBody>

          <DialogFooter className="sm:justify-stretch border-0 flex flex-col gap-2 sm:flex-row">
            <Button 
               variant="ghost" 
               className="flex-1 text-destructive"
               onClick={handleAbandon}
               isLoading={isAbandoning}
             >
               Bỏ cuộc
            </Button>
            <Button 
               variant="outline" 
               className="flex-1"
               onClick={() => setShowAbandonDialog(false)}
               disabled={isAbandoning}
             >
               Tiếp tục làm bài
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
