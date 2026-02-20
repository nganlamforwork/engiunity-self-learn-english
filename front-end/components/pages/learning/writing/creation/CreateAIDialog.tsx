"use client";

import { TopicSelector } from "@/components/pages/learning/speaking/creation/TopicSelector";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateAIWritingTask } from "@/hooks/features/use-writing-tasks";
import { TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from "@/lib/constants/writing-task-subtypes";
import { WritingTaskSubtype } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Sparkles } from "lucide-react";
import { useForm, useFormContext } from "react-hook-form";
import { z } from "zod";

const aiWritingTaskSchema = z.object({
  taskType: z.literal("TASK_2"), // Fixed to TASK_2 for now
  taskSubtype: z.string().refine((val) => val !== "UNKNOWN", {
    message: "Kiểu bài là bắt buộc",
  }),
  topic: z.string().min(1, "Chủ đề là bắt buộc").max(100),
  subtopic: z.string().optional(),
});

type AIWritingTaskFormValues = z.infer<typeof aiWritingTaskSchema>;

interface CreateAIDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateAIDialog({
  open,
  onOpenChange,
}: CreateAIDialogProps) {
  const form = useForm<AIWritingTaskFormValues>({
    resolver: zodResolver(aiWritingTaskSchema),
    defaultValues: {
      taskType: "TASK_2",
      taskSubtype: "UNKNOWN",
      topic: "",
      subtopic: "",
    },
  });

  const { mutate: createAI, isPending: isCreating } = useCreateAIWritingTask();

  const handleSubmit = async (values: AIWritingTaskFormValues) => {
    createAI({
      taskType: values.taskType,
      taskSubtype: values.taskSubtype as WritingTaskSubtype,
      topic: values.topic,
      subtopic: values.subtopic,
    }, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles size={20} className="text-primary" />
            Tạo đề Writing bằng AI
          </DialogTitle>
          <DialogDescription>
            Hệ thống AI sẽ tự động tạo một đề bài Writing chất lượng dựa trên các tiêu chí bạn chọn.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 rounded-xl p-4 flex gap-3 text-sm text-blue-700 dark:text-blue-400">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Thông báo về Task 1</p>
            <p className="opacity-90">
                Hiện tại AI Generation chỉ hỗ trợ <b>Task 2</b>. Task 1 yêu cầu phân tích và tạo dữ liệu hình ảnh (biểu đồ, bản đồ) phức tạp nên sẽ được cập nhật trong tương lai.
            </p>
          </div>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col flex-1 min-h-0"
          >
            <DialogBody className="flex-1 min-h-0 overflow-y-auto space-y-4 pb-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1">
                    1. Loại đề bài
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormItem >
                      <FormLabel>Task Type</FormLabel>
                      <Select defaultValue="TASK_2" disabled>
                        <SelectTrigger className="h-10 bg-muted/30">
                          <SelectValue placeholder="Task 2" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TASK_2">Task 2</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>

                    <FormField
                      control={form.control}
                      name="taskSubtype" 
                      required
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kiểu bài viết (Subtype)</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-10">
                                <SelectValue placeholder="Chọn kiểu bài..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="UNKNOWN">Chưa chọn</SelectItem>
                              {TASK_2_SUBTYPES.map(key => (
                                <SelectItem key={key} value={key}>
                                  {WRITING_TASK_SUBTYPES[key].label.vi}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1">
                    2. Chủ đề & Nội dung
                  </h3>
                  <FormField
                    control={form.control}
                    name="topic"
                    required
                    render={({ field }) => {
                      const ctx = useFormContext<AIWritingTaskFormValues>();
                      return (
                        <FormItem>
                          <TopicSelector
                            label="Chủ đề chính"
                            variant="form"
                            required
                            topicValue={field.value}
                            subtopicValue={ctx.watch("subtopic") ?? ""}
                            onTopicChange={(v) => {
                              field.onChange(v);
                              ctx.setValue("subtopic", "");
                            }}
                            onSubtopicChange={(v) => ctx.setValue("subtopic", v)}
                            error={ctx.formState.errors.topic?.message}
                          />
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                </div>
              </div>
            </DialogBody>
            <DialogFooter className="pt-4 border-t">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button 
                type="submit" 
                className="group"
                isLoading={isCreating}
                disabled={isCreating}
                endIcon={!isCreating && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
              >
                Tạo đề bài ngay
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
