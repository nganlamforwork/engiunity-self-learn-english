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
import {
    useCreateWritingTask,
    useUpdateWritingTaskMetadata,
} from "@/hooks/features/use-admin-writing-tasks";
import { TASK_1_SUBTYPES, TASK_2_SUBTYPES, WRITING_TASK_SUBTYPES } from "@/lib/constants/writing-task-subtypes";
import { adminWritingService } from "@/lib/services/admin-writing-service";
import type { TaskType, WritingTaskDifficulty, WritingTaskResponse, WritingTaskSubtype } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { writingTaskSchema, type WritingTaskFormValues } from "./schemas";

interface AdminWritingTaskDialogProps {
  /** If provided, dialogue is in EDIT mode. If null, it's in CREATE mode. */
  task: WritingTaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminWritingTaskDialog({
  task,
  open,
  onOpenChange,
}: AdminWritingTaskDialogProps) {
  const isEdit = !!task;
  const [isUploading, setIsUploading] = useState(false);

  const createMutation = useCreateWritingTask();
  const updateMutation = useUpdateWritingTaskMetadata();

  const isPending = createMutation.isPending || updateMutation.isPending || isUploading;

  const form = useForm<WritingTaskFormValues>({
    resolver: zodResolver(writingTaskSchema),
    defaultValues: {
      body: "",
      taskType: "TASK_2",
      taskSubtype: "UNKNOWN",
      topic: "",
      name: "",
      subtopic: "",
      illustration: null,
      difficulty: undefined,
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
        difficulty: task.difficulty ?? undefined,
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
        difficulty: undefined,
        sourceLabel: "",
        notes: "",
      });
    }
  }, [task, open, form]);

  const handleSubmit = async (values: WritingTaskFormValues) => {
    if (isEdit) {
      if (!task) return;
      
      let illustrationImageUrl: string | null = null;
      if (values.taskType === "TASK_1") {
        if (values.illustration?.file) {
          setIsUploading(true);
          try {
            illustrationImageUrl = await adminWritingService.uploadImage(values.illustration.file);
          } catch (err) {
            toast.error("Tải ảnh lên thất bại. Thử lại hoặc dán URL ảnh.");
            return;
          } finally {
            setIsUploading(false);
          }
        } else {
          illustrationImageUrl = values.illustration?.url?.trim() || "";
        }
      } else {
        // Task 2: No illustration allowed
        illustrationImageUrl = "";
      }

      await updateMutation.mutateAsync({
        id: task.id,
        body: {
          taskType: values.taskType,
          taskSubtype: values.taskSubtype as WritingTaskSubtype,
          name: values.name?.trim() || undefined,
          body: values.body.trim(),
          illustrationImageUrl,
          topic: values.topic?.trim() || "",
          subtopic: values.subtopic?.trim() || undefined,
          difficulty: values.difficulty as WritingTaskDifficulty || undefined,
          sourceLabel: values.sourceLabel?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
        },
      });
    } else {
      // Create mode
      if (values.illustration?.file) {
        const formData = new FormData();
        formData.append("body", values.body.trim());
        formData.append("taskType", values.taskType);
        if (values.topic?.trim()) formData.append("topic", values.topic.trim());
        
        if (values.name?.trim()) formData.append("name", values.name.trim());
        if (values.subtopic?.trim()) formData.append("subtopic", values.subtopic.trim());
        if (values.difficulty) formData.append("difficulty", values.difficulty);
        if (values.taskSubtype) formData.append("taskSubtype", values.taskSubtype);
        if (values.sourceLabel?.trim()) formData.append("sourceLabel", values.sourceLabel.trim());
        if (values.notes?.trim()) formData.append("notes", values.notes.trim());
        formData.append("illustration", values.illustration.file);

        await createMutation.mutateAsync({ type: "multipart", formData });
      } else {
        await createMutation.mutateAsync({
          type: "json",
          body: {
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
          },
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
          <DialogTitle>{isEdit ? "Sửa đề thi" : "Thêm đề thi Writing (SYSTEM)"}</DialogTitle>
          <DialogDescription>
            {isEdit 
              ? "Sửa toàn bộ thông tin đề thi. ID không đổi." 
              : "Tạo đề thi Task 1 hoặc Task 2. Nội dung và chủ đề là bắt buộc."}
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
                  required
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
                  render={({ field }) => {
                    const currentTaskType = form.watch("taskType");
                    const currentSubtypes = currentTaskType === "TASK_1" ? TASK_1_SUBTYPES : TASK_2_SUBTYPES;

                    return (
                      <FormItem>
                        <FormLabel>Kiểu bài viết (Subtype)</FormLabel>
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
                  const ctx = useFormContext<WritingTaskFormValues>();
                  return (
                    <FormItem>
                      <FormLabel className="sr-only">Chủ đề</FormLabel>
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
                    <FormLabel>Tên hiển thị (tùy chọn)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ví dụ: Cambridge 18 - Task 2"
                        className="h-10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.watch("taskType") === "TASK_1" && (
                <FormField
                  control={form.control}
                  name="illustration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ảnh minh họa (bắt buộc)</FormLabel>
                      <FormControl>
                        <ImageUploadField
                          value={field.value ?? null}
                          onChange={(value) => field.onChange(value)}
                          size="md"
                          mode="full"
                          placeholder={
                            isEdit 
                              ? "Kéo thả ảnh vào đây hoặc nhấn để chọn. Ảnh sẽ được gửi đi khi bạn nhấn 'Lưu'."
                              : "Kéo thả ảnh vào đây hoặc nhấn để chọn. Ảnh sẽ được gửi đi khi bạn nhấn 'Tạo đề thi'."
                          }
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
                    <FormLabel>Nội dung đề thi</FormLabel>
                    <p className="text-xs text-muted-foreground mb-1">
                      Có thể xuống dòng (đoạn văn). Hiển thị theo thứ tự: ảnh minh họa (nếu có) → nội dung.
                    </p>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập nội dung đề bài..."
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
                    <FormLabel>Ghi chú nội bộ</FormLabel>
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
                <Button type="submit" isLoading={isPending} disabled={isEdit && !isDirty}>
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
