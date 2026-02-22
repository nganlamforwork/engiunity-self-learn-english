'use client';

import { Badge } from "@/components/ui/badge";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useRefineSample } from "@/hooks/features/use-writing-attempts";
import { useCreateSampleAnswer } from "@/hooks/features/use-writing-tasks";
import { cn } from "@/lib/utils";
import { WritingAttempt, WritingTaskResponse } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Info, Sparkles, TrendingUp, Zap } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const formSchema = z.object({
  mode: z.enum(["REFINE", "CREATE"]),
  targetBandIncrement: z.number().min(0.5).max(9.0),
});

type FormValues = z.infer<typeof formSchema>;

interface GenerateWritingExampleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: WritingTaskResponse;
  latestGradedAttempt?: WritingAttempt | null;
  forceMode?: "REFINE" | "CREATE";
}

export function GenerateWritingExampleDialog({
  open,
  onOpenChange,
  task,
  latestGradedAttempt,
  forceMode,
}: GenerateWritingExampleDialogProps) {
  const { mutateAsync: createSample, isPending: isCreating } = useCreateSampleAnswer();
  const { mutateAsync: refineSample, isPending: isRefining } = useRefineSample();

  const currentBand = latestGradedAttempt?.gradingContent?.overallBand || 5.0;

  const initialMode = forceMode || (latestGradedAttempt ? "REFINE" : "CREATE");
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mode: initialMode,
      targetBandIncrement: initialMode === "REFINE" ? 1.0 : 7.0,
    },
  });

  // Reset form when dialog opens
  React.useEffect(() => {
    if (open) {
      const currentMode = forceMode || (latestGradedAttempt ? "REFINE" : "CREATE");
      form.reset({
        mode: currentMode,
        targetBandIncrement: currentMode === "REFINE" ? 1.0 : 7.0,
      });
    }
  }, [open, forceMode, latestGradedAttempt, form]);

  const mode = form.watch("mode");
  const targetValue = form.watch("targetBandIncrement");
  const predictedBand = mode === "REFINE" ? Math.min(9.0, currentBand + targetValue) : targetValue;

  // Snap value to valid range when mode changes
  React.useEffect(() => {
    if (mode === "REFINE" && targetValue > 2.0) {
      form.setValue("targetBandIncrement", 1.0);
    } else if (mode === "CREATE" && targetValue < 5.0) {
      form.setValue("targetBandIncrement", 7.0);
    }
  }, [mode, targetValue, form]);

  const isLoading = isCreating || isRefining;

  const onSubmit = async (values: FormValues) => {
    try {
      if (values.mode === "REFINE") {
        if (!latestGradedAttempt) {
           toast.error("Không tìm thấy lượt làm bài để nâng cấp.");
           return;
        }
        await refineSample({
          id: latestGradedAttempt.id,
          body: {
            mode: "REFINE",
            increment: values.targetBandIncrement,
          }
        });
      } else {
        // Task level sample generation (CREATE mode)
        await createSample({
          id: task.id,
          body: {
            mode: "CREATE",
            targetBand: predictedBand,
          }
        });
      }
      onOpenChange(false);
    } catch (error) {
      // Errors handled by hooks
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 fill-current text-primary" />
            Tạo câu trả lời mẫu
          </DialogTitle>
          <DialogDescription>
            Sử dụng AI để tạo các câu trả lời tham khảo, giúp bạn học cách phát triển ý tưởng và nâng cấp từ vựng.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden space-y-4">
            <DialogBody className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="mode"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-bold text-primary">1. Chế độ tạo</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                        >
                          <FormItem className="space-y-0">
                            <FormControl>
                              <RadioGroupItem 
                                value="REFINE" 
                                className="peer sr-only" 
                                id="refine" 
                                disabled={!!forceMode ? forceMode !== "REFINE" : !latestGradedAttempt}
                              />
                            </FormControl>
                            <Label
                              htmlFor="refine"
                              className={cn(
                                "flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full",
                                ((!!forceMode && forceMode !== "REFINE") || (!forceMode && !latestGradedAttempt)) && "opacity-50 cursor-not-allowed grayscale-[0.5]"
                              )}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle2 className={cn("h-5 w-5", (latestGradedAttempt || (forceMode === "REFINE")) ? "text-success" : "text-muted-foreground")} />
                                <span className="text-sm font-semibold">Refine (Cải thiện)</span>
                              </div>
                              <span className="text-xs text-muted-foreground leading-relaxed">
                                Chỉnh sửa và nâng cấp trực tiếp từ bài viết của bạn để đạt được band cao hơn.
                              </span>
                              {!latestGradedAttempt && !forceMode && (
                                <div className="mt-2 text-[10px] text-destructive font-medium bg-destructive/10 px-2 py-0.5 rounded">
                                  Cần ít nhất một bài đã chấm điểm
                                </div>
                              )}
                              {forceMode === "CREATE" && (
                                <div className="mt-2 text-[10px] text-muted-foreground font-medium bg-muted px-2 py-0.5 rounded italic">
                                  Chế độ này không khả dụng ở đây
                                </div>
                              )}
                              {(latestGradedAttempt || forceMode === "REFINE") && (
                                <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                                  <Zap className="h-3.5 w-3.5" />
                                  <span>Tối ưu từ vựng & ngữ pháp</span>
                                </div>
                              )}
                            </Label>
                          </FormItem>

                          <FormItem className="space-y-0">
                            <FormControl>
                              <RadioGroupItem 
                                value="CREATE" 
                                className="peer sr-only" 
                                id="create" 
                                disabled={!!forceMode ? forceMode !== "CREATE" : task.taskType === "TASK_1"}
                              />
                            </FormControl>
                            <Label
                              htmlFor="create"
                               className={cn(
                                "flex flex-col items-start justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/10 transition-all cursor-pointer h-full",
                                ((!!forceMode && forceMode !== "CREATE") || (!forceMode && task.taskType === "TASK_1")) && "opacity-50 cursor-not-allowed grayscale-[0.5]"
                              )}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle2 className={cn("h-5 w-5", (task.taskType !== "TASK_1" || forceMode === "CREATE") ? "text-success" : "text-muted-foreground")} />
                                <span className="text-sm font-semibold">Create (Khởi tạo mới)</span>
                              </div>
                              <span className="text-xs text-muted-foreground leading-relaxed">
                                Tạo ra các câu trả lời hoàn hoàn mới dựa trên chủ đề và trình độ mục tiêu.
                              </span>
                               {task.taskType === "TASK_1" && !forceMode && (
                                <div className="mt-2 text-[10px] text-destructive font-medium bg-destructive px-2 py-0.5 rounded">
                                  Hệ thống không hỗ trợ Task 1
                                </div>
                              )}
                              {forceMode === "REFINE" && (
                                <div className="mt-2 text-[10px] text-muted-foreground font-medium bg-muted px-2 py-0.5 rounded italic">
                                  Chế độ này không khả dụng ở đây
                                </div>
                              )}
                              {(task.taskType !== "TASK_1" || forceMode === "CREATE") && (
                                <div className="mt-2 flex items-center gap-1.5 text-xs text-success font-medium">
                                  <Zap className="h-3.5 w-3.5" />
                                  <span>Mở rộng ý tưởng mới</span>
                                </div>
                              )}
                            </Label>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetBandIncrement"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-sm font-bold text-primary">2. {mode === "REFINE" ? "Mức tăng band mục tiêu" : "Band mục tiêu"}</FormLabel>
                        <div className="flex items-center gap-2">
                          <Badge variant={field.value >= 1.5 || (mode === "CREATE" && field.value >= 8.0) ? "warning" : "secondary"} className="text-sm">
                            {mode === "REFINE" ? `+${field.value.toFixed(1)}` : field.value.toFixed(1)}
                          </Badge>
                          {mode === "REFINE" && (
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/5 border border-primary/10">
                              <span className="text-xs font-semibold text-muted-foreground/60 line-through">
                                {currentBand.toFixed(1)}
                              </span>
                              <TrendingUp className="h-3 w-3 text-primary" />
                              <span className="text-sm font-semibold text-primary">
                                {predictedBand.toFixed(1)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <FormControl>
                        <Slider
                          min={mode === "REFINE" ? 0.5 : 5.0}
                          max={mode === "REFINE" ? Math.min(2.0, 9.0 - currentBand) : 9.0}
                          step={mode === "REFINE" ? 0.5 : 0.5}
                          value={[field.value]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                          className="py-2"
                        />
                      </FormControl>
                      <FormDescription className="flex items-center gap-2 text-xs">
                        <Info className="h-3 w-3" />
                        {mode === "REFINE" 
                          ? "Đề xuất tăng từ 0.5 - 1.0 để đạt hiệu quả học tập tốt nhất."
                          : "Chọn độ khó của bài mẫu mà AI sẽ tạo ra cho bạn."}
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isLoading} className="min-w-[120px]">
                {isLoading ? "Đang xử lý..." : "Bắt đầu tạo"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>

  );
}
