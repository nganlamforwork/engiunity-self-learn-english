"use client";

import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAbandonWritingAttempt } from "@/hooks/features/use-writing-attempts";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface ResumeAttemptAlertDialogProps {
  taskId: string;
  inProgressAttemptId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartNew: () => void;
}

export const ResumeAttemptAlertDialog = ({
  taskId,
  inProgressAttemptId,
  open,
  onOpenChange,
  onStartNew
}: ResumeAttemptAlertDialogProps) => {
  const router = useRouter();
  const { mutateAsync: abandonAttempt } = useAbandonWritingAttempt();
  const [isAbandoning, setIsAbandoning] = useState(false);

  const handleContinue = () => {
    onOpenChange(false);
    // Continue means we just route them to the practice page with the existing attempt.
    // However, we just need to route to practice page, the page logic already resumes it.
    router.push(`/learning/writing/practice/${inProgressAttemptId}`);
  };

  const handleStartNew = async () => {
    setIsAbandoning(true);
    try {
      // First, abandon the existing in-progress attempt
      await abandonAttempt(inProgressAttemptId);
      
      // Then, alert parent to open the practice mode selector
      onOpenChange(false);
      onStartNew();
    } catch (error) {
      toast.error("Không thể hủy bỏ bài làm cũ. Vui lòng thử lại.");
    } finally {
      setIsAbandoning(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={isAbandoning ? undefined : onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Phát hiện bài làm dang dở</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn đang có một bài làm thao tác dở dang cho đề tài này. Bạn muốn tiếp tục bài làm cũ hay hủy bỏ bài đó để làm một bài viết hoàn toàn mới?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2 mt-4">
          <Button 
            variant="outline" 
            className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
            onClick={handleStartNew}
            isLoading={isAbandoning}
            disabled={isAbandoning}
          >
            Hủy bài cũ, Làm mới
          </Button>
          <Button 
            className="flex-1"
            onClick={handleContinue}
            disabled={isAbandoning}
          >
            Tiếp tục bài viết cũ
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
