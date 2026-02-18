"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateSimulationSessionMetadata } from '@/hooks/features/use-speaking-sessions';
import { SpeakingDifficulty, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const editSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên phiên học"),
  difficulty: z.nativeEnum(SpeakingDifficulty),
  source: z.string().optional(),
  notes: z.string().optional(),
});

type EditFormValues = z.infer<typeof editSchema>;

interface EditSessionDialogProps {
  session: SpeakingSimulationSession | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditSessionDialog: React.FC<EditSessionDialogProps> = ({ session, open, onOpenChange }) => {
  const { mutate: updateMetadata, isPending } = useUpdateSimulationSessionMetadata();

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: "",
      difficulty: SpeakingDifficulty.MEDIUM,
      source: "",
      notes: "",
    },
  });

  React.useEffect(() => {
    if (session && open) {
      form.reset({
        name: session.name?.trim() || session.part1Topic || session.part2And3Topic || "Phiên luyện Speaking",
        difficulty: (session.metadata?.difficulty) as SpeakingDifficulty ?? SpeakingDifficulty.MEDIUM,
        source: session.metadata?.source || "",
        notes: session.metadata?.notes || "",
      });
    }
  }, [session, open, form]);

  const onSubmit = (values: EditFormValues) => {
    if (!session) return;

    updateMetadata(
      {
        id: session.id,
        request: {
          name: values.name,
          difficulty: values.difficulty,
          source: values.source || undefined,
          notes: values.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil size={20} className="text-primary" />
            Chỉnh sửa phiên học
          </DialogTitle>
          <DialogDescription>
            Cập nhật tên phiên học, độ khó, nguồn và ghi chú.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control} required
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên phiên học</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nhập tên phiên học..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2 pt-2">
              <h3 className="text-sm font-bold text-primary">Thông tin bổ sung</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nguồn nội dung</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ví dụ: Cambridge 17 Test 1..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Độ khó luyện tập</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn độ khó" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={SpeakingDifficulty.NONE}>Không chọn</SelectItem>
                          <SelectItem value={SpeakingDifficulty.EASY}>Easy (Dễ)</SelectItem>
                          <SelectItem value={SpeakingDifficulty.MEDIUM}>Medium (Trung bình)</SelectItem>
                          <SelectItem value={SpeakingDifficulty.HARD}>Hard (Khó)</SelectItem>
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
                    <FormItem className="col-span-2">
                      <FormLabel>Ghi chú thêm</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Ghi chú cho phiên học này..." rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Hủy bỏ
              </Button>
              <Button type="submit" isLoading={isPending} disabled={isPending}>
                Lưu thay đổi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
