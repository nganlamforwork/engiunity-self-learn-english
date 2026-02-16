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
import { useCloneSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { GradingMode, SpeakingDifficulty, SpeakingSimulationSession } from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { GradingModeSelector } from './GradingModeSelector';

const cloneSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên phiên học"),
  gradingMode: z.nativeEnum(GradingMode),
  difficulty: z.nativeEnum(SpeakingDifficulty),
  source: z.string().optional(),
  notes: z.string().optional(),
});

type CloneFormValues = z.infer<typeof cloneSchema>;

interface CloneSessionDialogProps {
  session: SpeakingSimulationSession | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CloneSessionDialog: React.FC<CloneSessionDialogProps> = ({ session, open, onOpenChange }) => {
  const router = useRouter();
  const { mutate: cloneSession, isPending } = useCloneSimulationSession();

  const form = useForm<CloneFormValues>({
    resolver: zodResolver(cloneSchema),
    defaultValues: {
      name: "",
      gradingMode: GradingMode.PER_PART,
      difficulty: SpeakingDifficulty.MEDIUM,
      source: "",
      notes: "",
    },
  });

  // Reset form when session changes or dialog opens
  React.useEffect(() => {
    if (session && open) {
      form.reset({
        name: `${session.name || 'Speaking Session'} (copied)`,
        gradingMode: session.gradingMode,
        difficulty: (session.metadata?.difficulty) as SpeakingDifficulty || SpeakingDifficulty.MEDIUM,
        source: session.metadata?.source || "",
        notes: session.metadata?.notes || "",
      });
    }
  }, [session, open, form]);

  const onSubmit = (values: CloneFormValues) => {
    if (!session) return;

    cloneSession({ 
      id: session.id, 
      request: values
    }, {
      onSuccess: (data) => {
        onOpenChange(false);
        // Optionally redirect to the new session
        router.push(`/learning/speaking/simulation/sessions/${data.id}`);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy size={20} className="text-primary" />
            Nhân bản phiên học
          </DialogTitle>
          <DialogDescription>
            Tạo một phiên học mới với cùng bộ câu hỏi nhưng reset tiến trình.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên phiên học mới</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nhập tên phiên học..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gradingMode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chế độ chấm điểm</FormLabel>
                  <FormControl>
                    <GradingModeSelector
                      value={field.value}
                      onChange={field.onChange}
                    />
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
              <Button 
                type="submit" 
                isLoading={isPending}
                disabled={isPending}
              >
                Xác nhận Clone
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
