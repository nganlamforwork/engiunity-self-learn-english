"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useCreateWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { cn } from "@/lib/utils";
import { ArrowRight, PencilLine, Timer, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type PracticeMode = "PRACTICE" | "MOCK";

interface PracticeModeDialogProps {
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShowPreview?: () => void;
}

export function PracticeModeDialog({ taskId, open, onOpenChange, onShowPreview }: PracticeModeDialogProps) {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState<PracticeMode>("PRACTICE");
  const { mutate: createAttempt, isPending: isCreating } = useCreateWritingAttempt();

  const handleStart = () => {
    if (!taskId) return;
    
    createAttempt({
      taskId,
      practiceMode: selectedMode === "MOCK" ? "MOCK_TEST" : "PRACTICE"
    }, {
      onSuccess: (attempt) => {
        const modeParam = selectedMode === "MOCK" ? "mock" : "practice";
        const url = `/learning/writing/practice/${taskId}?mode=${modeParam}&attemptId=${attempt.id}`;
        window.open(url, '_blank');
        onOpenChange(false);
      }
    });
  };

  const modeOptions = [
    {
      id: "PRACTICE" as PracticeMode,
      title: "Chế độ Luyện tập",
      description: "Hỗ trợ tạm dừng và đặt lại thời gian. Phù hợp để rèn luyện kỹ năng và học từ vựng.",
      icon: Zap,
      color: "text-warning",
      bg: "bg-warning-subtle",
      activeBg: "bg-warning-subtle border-warning",
    },
    {
      id: "MOCK" as PracticeMode,
      title: "Chế độ Thi thử",
      description: "Áp lực thời gian thực tế. Tự động nộp bài khi hết giờ, không thể tạm dừng.",
      icon: Timer,
      color: "text-info",
      bg: "bg-info-subtle",
      activeBg: "bg-info-subtle border-info",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            <PencilLine size={20} className="text-primary" />
            Chọn chế độ luyện tập
          </DialogTitle>
          <DialogDescription>
            Lựa chọn phong cách rèn luyện phù hợp với nhu cầu của bạn.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="space-y-4">
          {modeOptions.map((option) => (
            <div
              key={option.id}
              onClick={() => setSelectedMode(option.id)}
              className={cn(
                "group relative flex items-start gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer hover:shadow-md",
                selectedMode === option.id 
                  ? option.activeBg 
                  : "bg-card border-border hover:border-border/80"
              )}
            >
              <div className={cn("p-3 rounded-xl shrink-0 transition-transform group-hover:scale-110", option.bg, option.color)}>
                <option.icon size={24} />
              </div>
              <div className="space-y-1">
                <p className={cn("font-bold text-base", selectedMode === option.id ? "text-foreground" : "text-muted-foreground")}>
                  {option.title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {option.description}
                </p>
              </div>
            </div>
          ))}
        </DialogBody>

        {onShowPreview && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              Bạn có muốn xem trước đề không?
              <Button 
                variant="link"
                size="link"
                className="font-bold"
                onClick={() => {
                  onOpenChange(false);
                  onShowPreview();
                }}
              >
                Bấm tại đây
              </Button>
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Để sau
          </Button>
          <Button 
            className="group font-bold" 
            onClick={handleStart}
            disabled={isCreating}
            isLoading={isCreating}
            endIcon={<ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />}
          >
            Bắt đầu ngay
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
