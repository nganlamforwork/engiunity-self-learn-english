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
import { Separator } from '@/components/ui/separator';
import { Textarea } from "@/components/ui/textarea";
import { useCreateSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { CreateSpeakingSimulationSessionRequest, GradingMode, QuestionsSource, SpeakingDifficulty } from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, FileText, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useFieldArray, useForm, UseFormReturn } from 'react-hook-form';
import * as z from 'zod';
import { GradingModeSelector } from '../GradingModeSelector';
import { PartSelector } from '../PartSelector';

const manualSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên phiên học"),
  gradingMode: z.nativeEnum(GradingMode),
  selectedParts: z.record(z.boolean()),
  source: z.string().optional(),
  difficulty: z.nativeEnum(SpeakingDifficulty),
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
}).superRefine((data, ctx) => {
  if (!Object.values(data.selectedParts).some(v => v)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Vui lòng chọn ít nhất 1 phần",
      path: ["selectedParts"],
    });
  }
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
      name: "",
      gradingMode: GradingMode.PER_PART,
      selectedParts: { 1: true, 2: true, 3: true },
      source: "",
      difficulty: SpeakingDifficulty.NONE,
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
      name: values.name,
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
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle >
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
              <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-2 pb-2">
                {step === 1 && <Step1Config form={form} />}
                {step === 2 && (
                  <Step2ManualEntry 
                    form={form}
                    part1Fields={part1Fields}
                    appendPart1={appendPart1}
                    removePart1={removePart1}
                    part3Fields={part3Fields}
                    appendPart3={appendPart3}
                    removePart3={removePart3}
                  />
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 mt-2 border-t bg-background">
                <Button type="button" variant="ghost" onClick={step === 1 ? () => onOpenChange(false) : () => setStep(1)} startIcon={step === 2 && <ArrowLeft size={14} />}
                >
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

interface StepProps {
  form: UseFormReturn<ManualValues>;
}

const Step1Config: React.FC<StepProps> = ({ form }) => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-primary flex items-center gap-1">1. Tên phiên học <span className="text-destructive">*</span></h3>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input {...field} placeholder="VD: IELTS Mock Test 01..." />
              </FormControl>
              <FormMessage className="text-xs font-medium" />
            </FormItem>
          )}
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-primary flex items-center gap-1">2. Các phần muốn luyện tập <span className="text-destructive">*</span></h3>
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
        <h3 className="text-sm font-bold text-primary">3. Chế độ đánh giá</h3>
        <GradingModeSelector
          value={form.watch("gradingMode")}
          onChange={(mode) => form.setValue("gradingMode", mode)}
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-primary">4. Thông tin bổ sung</h3>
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
              <Select onValueChange={field.onChange} defaultValue={field.value}>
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
);

interface Step2Props extends StepProps {
  part1Fields: any[];
  appendPart1: (value: any) => void;
  removePart1: (index: number) => void;
  part3Fields: any[];
  appendPart3: (value: any) => void;
  removePart3: (index: number) => void;
}

const Step2ManualEntry: React.FC<Step2Props> = ({ 
  form, 
  part1Fields, appendPart1, removePart1,
  part3Fields, appendPart3, removePart3
}) => (
  <div className="space-y-4">
    {form.watch("selectedParts")[1] && (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-primary">Part 1: Introduction & Interview</h3>
          <Button type="button" variant="ghost" size="xs" onClick={() => appendPart1({ questionText: "" })} startIcon={<Plus size={14} />}>
            Thêm câu hỏi
          </Button>
        </div>
        <div className="space-y-2">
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
              {part1Fields.length >= 1 && (
                <Button type="button" variant="destructive" mode="subtle" size="icon" onClick={() => removePart1(index)}>
                  <Trash2 size={18} />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {form.watch("selectedParts")[1] && form.watch("selectedParts")[2] && <Separator />}

    {form.watch("selectedParts")[2] && (
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-primary">Part 2: Individual Long Turn (Cue Card)</h3>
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
        <FormField
            control={form.control}
            name="manualContent.part2.cueCard.bulletPoints"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Các ý gợi ý (Bullet Points - Mỗi dòng 1 ý)</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field} 
                    value={Array.isArray(field.value) ? field.value.join('\n') : field.value}
                    onChange={(e) => field.onChange(e.target.value.split('\n'))}
                    placeholder={`Gợi ý 1\nGợi ý 2\nGợi ý 3`} 
                    rows={4}
                  />
                </FormControl>
              </FormItem>
            )}
          />
      </div>
    )}

    {(form.watch("selectedParts")[1] || form.watch("selectedParts")[2]) && form.watch("selectedParts")[3] && <Separator />}

    {form.watch("selectedParts")[3] && (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-primary">Part 3: Two-way Discussion</h3>
          <Button type="button" variant="ghost" size="xs" startIcon={<Plus size={14} />} onClick={() => appendPart3({ questionText: "" })}>
            Thêm câu hỏi
          </Button>
        </div>
        <div className="space-y-2">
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
              {part3Fields.length >= 1 && (
                <Button type="button" variant="destructive" mode="subtle" size="icon" onClick={() => removePart3(index)}>
                  <Trash2 size={18} />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
