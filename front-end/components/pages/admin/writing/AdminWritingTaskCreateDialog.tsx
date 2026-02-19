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
import type { CreateWritingTaskInput } from "@/hooks/features/use-admin-writing-tasks";
import type { AdminCreateWritingTaskRequest, TaskType, WritingTaskDifficulty } from "@/types/writing";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useFormContext } from "react-hook-form";
import type { CreateFormValues } from "./schemas";
import { createSchema } from "./schemas";

interface AdminWritingTaskCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CreateWritingTaskInput) => Promise<void>;
  isPending: boolean;
}

export function AdminWritingTaskCreateDialog({
  open,
  onOpenChange,
  onSubmit,
  isPending,
}: AdminWritingTaskCreateDialogProps) {
  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      body: "",
      taskType: "TASK_2",
      topic: "",
      name: "",
      subtopic: "",
      illustration: null,
      difficulty: undefined,
      sourceLabel: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        body: "",
        taskType: "TASK_2",
        topic: "",
        name: "",
        subtopic: "",
        illustration: null,
        difficulty: undefined,
        sourceLabel: "",
        notes: "",
      });
    }
  }, [open, form]);

  const handleSubmit = async (values: CreateFormValues) => {
    // If we have a local file, we use multipart
    if (values.illustration?.file) {
      const formData = new FormData();
      formData.append("body", values.body.trim());
      formData.append("taskType", values.taskType);
      formData.append("topic", values.topic.trim());
      
      if (values.name?.trim()) formData.append("name", values.name.trim());
      if (values.subtopic?.trim()) formData.append("subtopic", values.subtopic.trim());
      if (values.difficulty) formData.append("difficulty", values.difficulty);
      if (values.sourceLabel?.trim()) formData.append("sourceLabel", values.sourceLabel.trim());
      if (values.notes?.trim()) formData.append("notes", values.notes.trim());
      
      // Append the file
      formData.append("illustration", values.illustration.file);

      await onSubmit({ type: "multipart", formData });
    } else {
      // Otherwise use JSON
      const illustrationImageUrl = values.illustration?.url?.trim();
      const payload: AdminCreateWritingTaskRequest = {
        body: values.body.trim(),
        taskType: values.taskType as TaskType,
        topic: values.topic.trim(),
        name: values.name?.trim() || undefined,
        subtopic: values.subtopic?.trim() || undefined,
        illustrationImageUrl: illustrationImageUrl || undefined,
        difficulty: (values.difficulty as WritingTaskDifficulty) || undefined,
        sourceLabel: values.sourceLabel?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      };
      await onSubmit({ type: "json", body: payload });
    }
    
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Thêm đề thi Writing (SYSTEM)</DialogTitle>
          <DialogDescription>
            Tạo đề thi Task 1 hoặc Task 2. Nội dung và chủ đề là bắt buộc.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col flex-1 min-h-0"
          >
            <DialogBody className="flex-1 min-h-0 overflow-y-auto space-y-2 pb-4">
              <FormField
                control={form.control}
                name="taskType"
                required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại đề</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                name="topic"
                required
                render={({ field }) => {
                  const ctx = useFormContext();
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
                          onChange={(value) => {
                            // Simple update, no immediate upload anymore
                            field.onChange(value);
                          }}
                          size="md"
                          mode="full"
                          placeholder="Kéo thả ảnh vào đây hoặc nhấn để chọn. Ảnh sẽ được gửi đi khi bạn nhấn 'Tạo đề thi'."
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
            <DialogFooter className="pt-5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button type="submit" isLoading={isPending}>
                Tạo đề thi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
