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
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateUserWritingTask, useUpdateUserWritingTask } from "@/hooks/features/use-writing-tasks";
import { TASK_1_SUBTYPES, TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from "@/lib/constants/writing-task-subtypes";
import type { TaskType, WritingTaskDifficulty, WritingTaskResponse, WritingTaskSubtype } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useEffect } from "react";
import { useForm, useFormContext } from "react-hook-form";
import { z } from "zod";

/** Value from ImageUploadField: file (upload on submit) or url. */
const illustrationValueSchema = z
  .union([
    z.object({ file: z.instanceof(File), url: z.undefined().optional() }),
    z.object({ file: z.undefined().optional(), url: z.string().min(1) }),
  ])
  .nullable()
  .optional();

const manualWritingTaskSchema = z
  .object({
    body: z.string().min(1, "Nội dung đề thi là bắt buộc").max(10000),
    taskType: z.enum(["TASK_1", "TASK_2"]),
    taskSubtype: z.string().refine((val) => val !== "UNKNOWN", {
      message: "Vui lòng chọn kiểu bài viết",
    }),
    topic: z.string().max(100).optional(),
    name: z.string().max(200).optional(),
    subtopic: z.string().max(100).optional(),
    illustration: illustrationValueSchema,
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
    sourceLabel: z.string().max(100).optional(),
    notes: z.string().max(500).optional(),
  })
  .refine(
    (data) => {
      if (data.taskType !== "TASK_1") return true;
      if (!data.illustration) return false;
      return !!data.illustration.file || !!(data.illustration.url && data.illustration.url.trim());
    },
    { message: "Task 1 bắt buộc có ảnh minh họa.", path: ["illustration"] }
  );

type ManualWritingTaskFormValues = z.infer<typeof manualWritingTaskSchema>;

interface CreateManualDialogProps {
  task?: WritingTaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateManualDialog({
  task,
  open,
  onOpenChange,
}: CreateManualDialogProps) {
  const isEdit = !!task;
  const createMutation = useCreateUserWritingTask();
  const updateMutation = useUpdateUserWritingTask();

  const form = useForm<ManualWritingTaskFormValues>({
    resolver: zodResolver(manualWritingTaskSchema),
    defaultValues: {
      body: "",
      taskType: "TASK_2",
      taskSubtype: "UNKNOWN",
      topic: "",
      name: "",
      subtopic: "",
      illustration: null,
      difficulty: "MEDIUM",
      sourceLabel: "",
      notes: "",
    },
  });

  const { isDirty } = form.formState;

  useEffect(() => {
    if (!open) return;

    if (task) {
      form.reset({
        taskType: task.taskType,
        taskSubtype: task.taskSubtype ?? "UNKNOWN",
        name: task.name ?? "",
        body: task.body ?? "",
        topic: task.topic ?? "",
        subtopic: task.subtopic ?? "",
        illustration: task.illustrationImageUrl?.trim()
          ? { url: task.illustrationImageUrl!.trim() }
          : null,
        difficulty: task.difficulty ?? "MEDIUM",
        sourceLabel: task.sourceLabel ?? "",
        notes: task.notes ?? "",
      });
    } else {
      form.reset({
        body: "",
        taskType: "TASK_2",
        taskSubtype: "UNKNOWN",
        topic: "",
        name: "",
        subtopic: "",
        illustration: null,
        difficulty: "MEDIUM",
        sourceLabel: "",
        notes: "",
      });
    }
  }, [task, open, form]);

  const handleSubmit = async (values: ManualWritingTaskFormValues) => {
    if (isEdit) {
      if (!task) return;
      
      // For personal tasks, if user uploads a new file, we usually need multipart. 
      // But for simplicity in this refactor, let's match the backend expectation 
      // where PATCH /api/v1/writing/tasks/{id} takes JSON.
      // If illustration.file exists, we might need a separate upload flow or handle as multipart.
      // AdminWritingTaskService has uploadImage. For now, let's handle JSON update.
      
      await updateMutation.mutateAsync({
        id: task.id,
        body: {
          taskType: values.taskType,
          taskSubtype: values.taskSubtype as WritingTaskSubtype,
          name: values.name?.trim() || undefined,
          body: values.body.trim(),
          topic: values.topic?.trim() || undefined,
          subtopic: values.subtopic?.trim() || undefined,
          difficulty: values.difficulty as WritingTaskDifficulty || undefined,
          sourceLabel: values.sourceLabel?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
          illustrationImageUrl: values.illustration?.url?.trim() || (values.illustration?.file ? undefined : ""),
        },
      });
    } else {
      // Create mode
      if (values.illustration?.file) {
        const formData = new FormData();
        formData.append("body", values.body.trim());
        formData.append("taskType", values.taskType);
        formData.append("topic", values.topic?.trim() || "");
        if (values.name?.trim()) formData.append("name", values.name.trim());
        if (values.subtopic?.trim()) formData.append("subtopic", values.subtopic.trim());
        if (values.difficulty) formData.append("difficulty", values.difficulty);
        if (values.taskSubtype) formData.append("taskSubtype", values.taskSubtype);
        if (values.sourceLabel?.trim()) formData.append("sourceLabel", values.sourceLabel.trim());
        if (values.notes?.trim()) formData.append("notes", values.notes.trim());
        formData.append("illustration", values.illustration.file);

        await createMutation.mutateAsync(formData);
      } else {
        await createMutation.mutateAsync({
          body: values.body.trim(),
          taskType: values.taskType as TaskType,
          taskSubtype: values.taskSubtype as WritingTaskSubtype,
          topic: values.topic?.trim() || "",
          name: values.name?.trim() || undefined,
          subtopic: values.subtopic?.trim() || undefined,
          illustrationImageUrl: values.illustration?.url?.trim() || undefined,
          difficulty: values.difficulty as WritingTaskDifficulty || undefined,
          sourceLabel: values.sourceLabel?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
        });
      }
    }
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Sửa đề Writing" : "Tạo đề Writing thủ công"}</DialogTitle>
          <DialogDescription>
            {isEdit 
              ? "Cập nhật thông tin đề đề bài của bạn." 
              : "Tự thêm đề bài của bạn để luyện tập và nhận đánh giá từ AI."}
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
                  required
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
                        disabled={isEdit}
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
                  required
                  render={({ field }) => {
                    const currentTaskType = form.watch("taskType");
                    const currentSubtypes = currentTaskType === "TASK_1" ? TASK_1_SUBTYPES : TASK_2_SUBTYPES;

                    return (
                      <FormItem>
                        <FormLabel>Kiểu bài viết</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-10">
                              <SelectValue placeholder="Chọn kiểu bài..." />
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
                  const ctx = useFormContext<ManualWritingTaskFormValues>();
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
                    <FormLabel>Tên đề bài (tùy chọn)</FormLabel>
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
                  name="illustration"
                  required={form.watch("taskType") === "TASK_1"}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ảnh minh họa (bắt buộc)</FormLabel>
                      <FormControl>
                        <ImageUploadField
                          value={field.value ?? null}
                          onChange={(value) => field.onChange(value)}
                          size="md"
                          mode="full"
                          placeholder="Kéo thả ảnh vào đây hoặc nhấn để chọn. Bạn cũng có thể dán URL ảnh trực tiếp."
                          error={form.formState.errors.illustration?.message as string | undefined}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="body"
                required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nội dung đề bài</FormLabel>
                    <p className="text-xs text-muted-foreground mb-1">
                      Có thể xuống dòng (đoạn văn). Hiển thị theo thứ tự: ảnh minh họa (nếu có) → nội dung.
                    </p>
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
                      <FormLabel>Độ khó</FormLabel>
                      <Select
                        onValueChange={(v) => field.onChange(v === "NONE" ? undefined : v)}
                        value={field.value ?? "NONE"}
                      >
                        <FormControl>
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder="Không chọn" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="NONE">Không chọn</SelectItem>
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
                  name="sourceLabel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nguồn (vd. Cambridge 18)</FormLabel>
                      <FormControl>
                        <Input placeholder="Tùy chọn" className="h-10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ghi chú cá nhân</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tùy chọn"
                        className="min-h-[60px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </DialogBody>
            <DialogFooter className="flex-col sm:flex-row gap-3 pt-2">
              {isEdit && !isDirty && (
                <div className="flex items-center gap-2 text-destructive text-sm font-medium animate-in fade-in slide-in-from-bottom-2 duration-300 mr-auto mb-2 sm:mb-0">
                  <AlertCircle size={16} />
                  <span>Chưa có thay đổi nào để lưu.</span>
                </div>
              )}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Hủy
                </Button>
                <Button type="submit" isLoading={isEdit ? updateMutation.isPending : createMutation.isPending} disabled={isEdit && !isDirty}>
                  {isEdit ? "Lưu" : "Tạo đề thi"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
