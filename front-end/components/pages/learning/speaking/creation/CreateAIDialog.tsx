"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { CreateSpeakingSimulationSessionRequest, GradingMode, QuestionsSource } from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { GradingModeSelector } from '../GradingModeSelector';
import { PartSelector } from '../PartSelector';
import { TopicSelector } from './TopicSelector';

const aiSchema = z.object({
  name: z.string().optional(),
  gradingMode: z.nativeEnum(GradingMode),
  selectedParts: z.record(z.boolean()),
  part1Topic: z.string().optional(),
  part1Subtopic: z.string().optional(),
  part2And3Topic: z.string().optional(),
  part2And3Subtopic: z.string().optional(),
}).superRefine((data, ctx) => {
  if (!Object.values(data.selectedParts).some(v => v)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Vui lòng chọn ít nhất 1 phần",
      path: ["selectedParts"],
    });
  }
  if (data.selectedParts[1] && (!data.part1Topic || data.part1Topic.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Vui lòng chọn chủ đề cho Part 1",
      path: ["part1Topic"],
    });
  }
  if ((data.selectedParts[2] || data.selectedParts[3]) && (!data.part2And3Topic || data.part2And3Topic.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Vui lòng chọn chủ đề cho Part 2 & 3",
      path: ["part2And3Topic"],
    });
  }
});

type AIFormValues = z.infer<typeof aiSchema>;

interface CreateAIDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateAIDialog: React.FC<CreateAIDialogProps> = ({ open, onOpenChange, onSuccess }) => {
  const router = useRouter();
  const { mutate: createSession, isPending } = useCreateSimulationSession();

  const form = useForm<AIFormValues>({
    resolver: zodResolver(aiSchema),
    defaultValues: {
      name: "",
      gradingMode: GradingMode.PER_PART,
      selectedParts: { 1: true, 2: true, 3: true },
      part1Topic: "",
      part1Subtopic: "",
      part2And3Topic: "",
      part2And3Subtopic: "",
    },
  });

  const onSubmit = (values: AIFormValues) => {
    const request: CreateSpeakingSimulationSessionRequest = {
      name: values.name,
      gradingMode: values.gradingMode,
      selectedParts: values.selectedParts,
      questionsSource: QuestionsSource.AI_GENERATED,
      part1Topic: values.part1Topic,
      part1Subtopic: values.part1Subtopic,
      part2And3Topic: values.part2And3Topic,
      part2And3Subtopic: values.part2And3Subtopic,
      metadata: {},
    };

    createSession(request, {
      onSuccess: (data) => {
        onSuccess();
        router.push(`/learning/speaking/simulation/sessions/${data.id}`);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            <Sparkles size={20} className="text-primary" />
            Tạo phiên học bằng AI
          </DialogTitle>
          <DialogDescription>
            Hệ thống sẽ tự động tạo gói câu hỏi dựa trên chủ đề bạn chọn.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="h-full flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-4">          
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-primary">
                      1. Tên phiên học
                    </h3>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Input 
                          {...form.register("name")}
                          placeholder="Để trống để AI tự tạo tiêu đề..."
                          className="h-10 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                <h3 className="text-sm font-bold text-primary flex items-center gap-1">
                  2. Các phần muốn luyện tập <span className="text-destructive">*</span>
                </h3>
                <PartSelector
                  selectedParts={form.watch("selectedParts")}
                  onChange={(parts) => form.setValue("selectedParts", parts, { shouldValidate: true })}
                />
                {form.formState.errors.selectedParts && (
                  <p className="text-xs font-medium text-destructive mt-1">
                    {form.formState.errors.selectedParts.message as unknown as string}
                  </p>
                )}
                </div>
                <div className="space-y-2">
                    <h3 className="text-sm font-bold text-primary">
                    3. Chế độ đánh giá
                    </h3>
                    <GradingModeSelector
                    value={form.watch("gradingMode")}
                    onChange={(mode) => form.setValue("gradingMode", mode)}
                    />
                </div>
                <div className="space-y-2">
                   <h3 className="text-sm font-bold text-primary">
                  4. Chủ đề luyện nói
                </h3>
                {form.watch("selectedParts")[1] && (
                      <TopicSelector 
                        label="Part 1"
                        topicValue={form.watch("part1Topic")}
                        subtopicValue={form.watch("part1Subtopic")}
                        onTopicChange={(val: string) => form.setValue("part1Topic", val)}
                        onSubtopicChange={(val: string) => form.setValue("part1Subtopic", val)}
                        error={form.formState.errors.part1Topic?.message}
                      />
                    )}
                    {(form.watch("selectedParts")[2] || form.watch("selectedParts")[3]) && (
                      <TopicSelector 
                        label="Part 2 & 3"
                        topicValue={form.watch("part2And3Topic")}
                        subtopicValue={form.watch("part2And3Subtopic")}
                        onTopicChange={(val: string) => form.setValue("part2And3Topic", val)}
                        onSubtopicChange={(val: string) => form.setValue("part2And3Subtopic", val)}
                        error={form.formState.errors.part2And3Topic?.message}
                      />
                    )}
                </div>
                
                </div>

              <div className="flex justify-end gap-3 pt-4 mt-4 border-t bg-background">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                  Hủy bỏ
                </Button>
                <Button 
                  type="submit" 
                  isLoading={isPending}
                  disabled={isPending}
                  className="group"
                  endIcon={<ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
                >
                  Tạo và Bắt đầu
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
