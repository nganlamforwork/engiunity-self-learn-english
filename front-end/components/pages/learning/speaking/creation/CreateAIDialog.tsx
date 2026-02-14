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
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-ai';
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
  gradingMode: z.nativeEnum(GradingMode),
  selectedParts: z.record(z.boolean()),
  part1Topic: z.string().optional(),
  part1Subtopic: z.string().optional(),
  part2And3Topic: z.string().optional(),
  part2And3Subtopic: z.string().optional(),
  source: z.string().optional(),
  difficulty: z.string().optional(),
  notes: z.string().optional(),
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
      gradingMode: GradingMode.PER_PART,
      selectedParts: { 1: true, 2: true, 3: true },
      part1Topic: "",
      part1Subtopic: "",
      part2And3Topic: "",
      part2And3Subtopic: "",
      source: "",
      difficulty: "Medium",
      notes: "",
    },
  });

  const onSubmit = (values: AIFormValues) => {
    const request: CreateSpeakingSimulationSessionRequest = {
      gradingMode: values.gradingMode,
      selectedParts: values.selectedParts,
      questionsSource: QuestionsSource.AI_GENERATED,
      part1Topic: values.part1Topic,
      part1Subtopic: values.part1Subtopic,
      part2And3Topic: values.part2And3Topic,
      part2And3Subtopic: values.part2And3Subtopic,
      metadata: {
        source: values.source || "AI Generated",
        difficulty: values.difficulty,
        notes: values.notes,
      },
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
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] flex flex-col p-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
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
                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <h3 className="text-sm font-bold text-primary">
                    1. Cấu hình bài thi
                  </h3>
                  <div className="space-y-4">
                    <PartSelector
                      selectedParts={form.watch("selectedParts")}
                      onChange={(parts) => form.setValue("selectedParts", parts)}
                    />
                    <GradingModeSelector
                      value={form.watch("gradingMode")}
                      onChange={(mode) => form.setValue("gradingMode", mode)}
                    />
                  </div>
                </div>
                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <h3 className="text-sm font-bold text-primary">2. Chủ đề AI</h3>
                  <div className="space-y-4">
                    {form.watch("selectedParts")[1] && (
                      <TopicSelector 
                        label="Part 1"
                        topicValue={form.watch("part1Topic")}
                        subtopicValue={form.watch("part1Subtopic")}
                        onTopicChange={(val: string) => form.setValue("part1Topic", val)}
                        onSubtopicChange={(val: string) => form.setValue("part1Subtopic", val)}
                      />
                    )}
                    {(form.watch("selectedParts")[2] || form.watch("selectedParts")[3]) && (
                      <TopicSelector 
                        label="Part 2 & 3"
                        topicValue={form.watch("part2And3Topic")}
                        subtopicValue={form.watch("part2And3Subtopic")}
                        onTopicChange={(val: string) => form.setValue("part2And3Topic", val)}
                        onSubtopicChange={(val: string) => form.setValue("part2And3Subtopic", val)}
                      />
                    )}
                  </div>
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
