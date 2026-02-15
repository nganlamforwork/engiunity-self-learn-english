"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-ai';
import { CreateSpeakingSimulationSessionRequest, GradingMode, QuestionsSource } from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, FileText, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { GradingModeSelector } from '../GradingModeSelector';
import { PartSelector } from '../PartSelector';

const manualSchema = z.object({
  gradingMode: z.nativeEnum(GradingMode),
  selectedParts: z.record(z.boolean()),
  source: z.string().optional(),
  difficulty: z.string().optional(),
  notes: z.string().optional(),
  manualContent: z.object({
    part1: z.array(z.object({ questionText: z.string() })).optional(),
    part2: z.object({
      cueCard: z.object({
        instructions: z.string(),
        bulletPoints: z.array(z.string()),
        preparationTimeSeconds: z.number().default(60),
      }),
    }).optional(),
    part3: z.array(z.object({ questionText: z.string() })).optional(),
  }),
});

type ManualValues = z.infer<typeof manualSchema>;

interface CreateManualDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateManualDialog: React.FC<CreateManualDialogProps> = ({ open, onOpenChange, onSuccess }) => {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const { mutate: createSession, isPending } = useCreateSimulationSession();

  const form = useForm<ManualValues>({
    resolver: zodResolver(manualSchema),
    defaultValues: {
      gradingMode: GradingMode.PER_PART,
      selectedParts: { 1: true, 2: true, 3: true },
      source: "",
      difficulty: "Medium",
      notes: "",
      manualContent: {
        part1: [{ questionText: "" }],
        part2: {
          cueCard: {
            instructions: "",
            bulletPoints: [""],
            preparationTimeSeconds: 60,
          },
        },
        part3: [{ questionText: "" }],
      },
    },
  });

  const { fields: part1Fields, append: appendPart1, remove: removePart1 } = useFieldArray({
    control: form.control,
    name: "manualContent.part1",
  });

  const { fields: part3Fields, append: appendPart3, remove: removePart3 } = useFieldArray({
    control: form.control,
    name: "manualContent.part3",
  });

  const onSubmit = (values: ManualValues) => {
    if (step === 1) {
      setStep(2);
      return;
    }

    const request: CreateSpeakingSimulationSessionRequest = {
      gradingMode: values.gradingMode,
      selectedParts: values.selectedParts,
      questionsSource: QuestionsSource.MANUAL,
      content: {
        part1: {
          questions: values.manualContent.part1?.map((q, i) => ({ id: `p1-${i}`, questionText: q.questionText })) || [],
          responses: [],
        },
        part2: {
          cueCard: values.manualContent.part2?.cueCard,
        },
        part3: {
          questions: values.manualContent.part3?.map((q, i) => ({ id: `p3-${i}`, questionText: q.questionText })) || [],
          responses: [],
        },
      },
      metadata: {
        source: values.source || "Manual Entry",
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
            <FileText size={20} className="text-primary" />
            Tạo phiên học thủ công
          </DialogTitle>
          <DialogDescription>
            Tự điền thông tin cấu hình và câu hỏi cho từng Part.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="h-full flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-6 pb-2">
                {step === 1 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="p-4 rounded-xl border bg-card space-y-2">
                      <h3 className="text-sm font-bold text-primary">1. Cấu hình bài thi</h3>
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
                      <h3 className="text-sm font-bold text-primary">2. Thông tin bổ sung</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="source"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nguồn</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="VD: Cambridge 17..." />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="difficulty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Độ khó</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Medium" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem className="col-span-2">
                              <FormLabel>Ghi chú</FormLabel>
                              <FormControl>
                                <Textarea {...field} placeholder="Ghi chú cá nhân..." rows={3} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    {form.watch("selectedParts")[1] && (
                      <div className="p-4 rounded-xl border bg-card/50 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-primary">Part 1: Introduction & Interview</h3>
                          <Button type="button" variant="outline" size="sm" onClick={() => appendPart1({ questionText: "" })}>
                            <Plus size={16} className="mr-2" /> Thêm câu hỏi
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {part1Fields.map((field, index) => (
                            <div key={field.id} className="flex gap-2">
                              <FormField
                                control={form.control}
                                name={`manualContent.part1.${index}.questionText`}
                                render={({ field }) => (
                                  <FormItem className="flex-1">
                                    <FormControl>
                                      <Input {...field} placeholder={`Câu hỏi ${index + 1}`} />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                              {part1Fields.length > 1 && (
                                <Button type="button" variant="ghost" size="icon" onClick={() => removePart1(index)} className="text-destructive">
                                  <Trash2 size={18} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {form.watch("selectedParts")[2] && (
                      <div className="p-4 rounded-xl border bg-card/50 space-y-4">
                        <h3 className="text-sm font-bold text-primary">Part 2: Individual Long Turn (Cue Card)</h3>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="manualContent.part2.cueCard.instructions"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Chủ đề/Yêu cầu (You should say:)</FormLabel>
                                <FormControl>
                                  <Textarea {...field} placeholder="Describe a place you visited..." />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <div className="space-y-2">
                            <FormLabel>Các ý gợi ý (Bullet Points - Mỗi dòng 1 ý)</FormLabel>
                            <Textarea 
                              placeholder="Ý 1&#10;Ý 2&#10;Ý 3"
                              value={form.watch("manualContent.part2.cueCard.bulletPoints")?.join("\n") || ""}
                              onChange={(e) => form.setValue("manualContent.part2.cueCard.bulletPoints", e.target.value.split("\n"))}
                              rows={4}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {form.watch("selectedParts")[3] && (
                      <div className="p-4 rounded-xl border bg-card/50 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-primary">Part 3: Two-way Discussion</h3>
                          <Button type="button" variant="outline" size="sm" onClick={() => appendPart3({ questionText: "" })}>
                            <Plus size={16} className="mr-2" /> Thêm câu hỏi
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {part3Fields.map((field, index) => (
                            <div key={field.id} className="flex gap-2">
                              <FormField
                                control={form.control}
                                name={`manualContent.part3.${index}.questionText`}
                                render={({ field }) => (
                                  <FormItem className="flex-1">
                                    <FormControl>
                                      <Input {...field} placeholder={`Câu hỏi thảo luận ${index + 1}`} />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                              {part3Fields.length > 1 && (
                                <Button type="button" variant="ghost" size="icon" onClick={() => removePart3(index)} className="text-destructive">
                                  <Trash2 size={18} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 mt-2 border-t bg-background">
                <Button type="button" variant="ghost" onClick={step === 1 ? () => onOpenChange(false) : () => setStep(1)}>
                  {step === 1 ? "Hủy bỏ" : "Quay lại"}
                </Button>
                <Button type="submit" className="group" isLoading={isPending} disabled={isPending}>
                  {step === 1 ? (
                    <>Tiếp theo <ArrowRight size={18} className="ml-2 transition-transform group-hover:translate-x-1" /></>
                  ) : (
                    "Tạo và Bắt đầu"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
