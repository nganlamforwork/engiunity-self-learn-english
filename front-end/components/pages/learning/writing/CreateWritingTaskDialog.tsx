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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateUserWritingTask } from "@/hooks/features/use-writing-tasks";
import { TASK_1_SUBTYPES, TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from "@/lib/constants/writing-task-subtypes";
import type { TaskType, WritingTaskDifficulty, WritingTaskSubtype } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFormContext } from "react-hook-form";
import { z } from "zod";

const userWritingTaskSchema = z.object({
  body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
  taskType: z.enum(["TASK_1", "TASK_2"]),
  taskSubtype: z.string().optional().default("UNKNOWN"),
  topic: z.string().min(1, "Chủ đề là bắt buộc").max(100),
  name: z.string().max(200).optional(),
  subtopic: z.string().max(100).optional(),
  illustrationImageUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  notes: z.string().max(500).optional(),
});

type UserWritingTaskFormValues = z.infer<typeof userWritingTaskSchema>;

interface CreateWritingTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateWritingTaskDialog({
  open,
  onOpenChange,
}: CreateWritingTaskDialogProps) {
  const createMutation = useCreateUserWritingTask();

  const form = useForm<UserWritingTaskFormValues>({
    resolver: zodResolver(userWritingTaskSchema),
    defaultValues: {
      body: "",
      taskType: "TASK_2",
      taskSubtype: "UNKNOWN",
      topic: "",
      name: "",
      subtopic: "",
      illustrationImageUrl: "",
      difficulty: "MEDIUM",
      notes: "",
    },
  });

  const handleSubmit = async (values: UserWritingTaskFormValues) => {
    await createMutation.mutateAsync({
      body: values.body.trim(),
      taskType: values.taskType as TaskType,
      taskSubtype: values.taskSubtype as WritingTaskSubtype,
      topic: values.topic.trim(),
      name: values.name?.trim() || undefined,
      subtopic: values.subtopic?.trim() || undefined,
      illustrationImageUrl: values.illustrationImageUrl?.trim() || undefined,
      difficulty: values.difficulty as WritingTaskDifficulty || undefined,
      notes: values.notes?.trim() || undefined,
    });
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Tạo đề Writing riêng</DialogTitle>
          <DialogDescription>
            Tự thêm đề bài của bạn để luyện tập và nhận đánh giá từ AI.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col flex-1 min-h-0"
          >
            <DialogBody className="flex-1 min-h-0 overflow-y-auto space-y-4 pb-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="taskType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loại đề</FormLabel>
                      <Select 
                        onValueChange={(v) => {
                          field.onChange(v);
                          form.setValue("taskSubtype", "UNKNOWN");
                        }} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="TASK_1">Task 1</SelectItem>
                          <SelectItem value="TASK_2">Task 2</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taskSubtype"
                  render={({ field }) => {
                    const currentTaskType = form.watch("taskType");
                    const currentSubtypes = currentTaskType === "TASK_1" ? TASK_1_SUBTYPES : TASK_2_SUBTYPES;

                    return (
                      <FormItem>
                        <FormLabel>Kiểu bài viết</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-10">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="UNKNOWN">Chưa chọn</SelectItem>
                            {currentSubtypes.map(key => (
                               <SelectItem key={key} value={key}>
                                 {WRITING_TASK_SUBTYPES[key].label.vi}
                               </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => {
                  const ctx = useFormContext<UserWritingTaskFormValues>();
                  return (
                    <FormItem>
                      <TopicSelector
                        label="Chủ đề"
                        variant="form"
                        topicValue={field.value}
                        subtopicValue={ctx.watch("subtopic") ?? ""}
                        onTopicChange={(v) => {
                          field.onChange(v);
                          ctx.setValue("subtopic", "");
                        }}
                        onSubtopicChange={(v) => ctx.setValue("subtopic", v)}
                        error={ctx.formState.errors.topic?.message as string | undefined}
                      />
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên đề bài (khuyên dùng)</FormLabel>
                    <FormControl>
                      <Input placeholder="Vd: Cambridge 18 - Test 1" className="h-10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch("taskType") === "TASK_1" && (
                <FormField
                  control={form.control}
                  name="illustrationImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL ảnh minh họa</FormLabel>
                      <FormControl>
                        <Input placeholder="Dán link ảnh tại đây (bắt buộc cho Task 1)" className="h-10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nội dung đề bài</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập yêu cầu của đề bài..."
                        className="min-h-[120px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Độ khó mong muốn</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="EASY">Dễ</SelectItem>
                          <SelectItem value="MEDIUM">Trung bình</SelectItem>
                          <SelectItem value="HARD">Khó</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú (tùy chọn)</FormLabel>
                      <FormControl>
                        <Input placeholder="Ghi chú cá nhân..." className="h-10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </DialogBody>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button type="submit" isLoading={createMutation.isPending}>
                Tạo đề thi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
