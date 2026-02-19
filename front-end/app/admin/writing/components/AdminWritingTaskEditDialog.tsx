"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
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
import type { WritingTaskResponse } from "@/types/writing";
import type { AdminUpdateWritingTaskRequest } from "@/types/writing";
import type { WritingTaskDifficulty } from "@/types/writing";
import type { UpdateFormValues } from "../schemas";
import { updateSchema } from "../schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface AdminWritingTaskEditDialogProps {
  task: WritingTaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (id: string, body: AdminUpdateWritingTaskRequest) => Promise<void>;
  isPending: boolean;
}

export function AdminWritingTaskEditDialog({
  task,
  open,
  onOpenChange,
  onSubmit,
  isPending,
}: AdminWritingTaskEditDialogProps) {
  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      name: "",
      body: "",
      topic: "",
      subtopic: "",
      difficulty: undefined,
      sourceLabel: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (task && open) {
      form.reset({
        name: task.name ?? "",
        body: task.body ?? "",
        topic: task.topic ?? "",
        subtopic: task.subtopic ?? "",
        difficulty: task.difficulty ?? undefined,
        sourceLabel: task.sourceLabel ?? "",
        notes: task.notes ?? "",
      });
    }
  }, [task, open, form]);

  const handleSubmit = async (values: UpdateFormValues) => {
    if (!task) return;
    const body: AdminUpdateWritingTaskRequest = {
      name: values.name?.trim() || undefined,
      body: values.body?.trim() || undefined,
      topic: values.topic?.trim() || undefined,
      subtopic: values.subtopic?.trim() || undefined,
      difficulty: values.difficulty as WritingTaskDifficulty | undefined,
      sourceLabel: values.sourceLabel?.trim() || undefined,
      notes: values.notes?.trim() || undefined,
    };
    if (
      Object.keys(body).every((k) => (body as Record<string, unknown>)[k] === undefined)
    ) {
      toast.error("Cần thay đổi ít nhất một trường.");
      return;
    }
    await onSubmit(task.id, body);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Sửa đề thi</DialogTitle>
          <DialogDescription>
            Admin có thể sửa toàn bộ: tên, nội dung, chủ đề, chủ đề phụ, độ khó, nguồn, ghi chú.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col flex-1 min-h-0 overflow-y-auto space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên hiển thị</FormLabel>
                  <FormControl>
                    <Input className="h-10" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nội dung đề thi</FormLabel>
                  <FormControl>
                    <Textarea className="min-h-[100px] resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chủ đề</FormLabel>
                    <FormControl>
                      <Input className="h-10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subtopic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chủ đề phụ</FormLabel>
                    <FormControl>
                      <Input className="h-10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
                  <FormLabel>Nguồn</FormLabel>
                  <FormControl>
                    <Input className="h-10" placeholder="vd. Cambridge 18" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <Textarea className="min-h-[80px] resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button type="submit" isLoading={isPending}>
                Lưu
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
