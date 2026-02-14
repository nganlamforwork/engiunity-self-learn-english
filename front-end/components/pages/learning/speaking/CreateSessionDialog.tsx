import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useCreateSimulationSession, useGenerateQuestions } from '@/hooks/features/use-speaking-ai';
import { IELTS_TOPICS, IeltsTopicKey } from '@/lib/constants/ielts-topics';
import { cn } from '@/lib/utils';
import {
  CreateSpeakingSimulationSessionRequest,
  GradingMode,
  QuestionGenerationRequest,
  QuestionsSource,
} from '@/types/speaking-simulation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronsUpDown, Loader2, Plus, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { GradingModeSelector } from './GradingModeSelector';
import { PartSelector } from './PartSelector';

const createSessionSchema = z.object({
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

type CreateSessionValues = z.infer<typeof createSessionSchema>;

export const CreateSessionDialog: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [openPart1TopicCombo, setOpenPart1TopicCombo] = useState(false);
  const [openPart1SubtopicCombo, setOpenPart1SubtopicCombo] = useState(false);
  const [openPart2TopicCombo, setOpenPart2TopicCombo] = useState(false);
  const [openPart2SubtopicCombo, setOpenPart2SubtopicCombo] = useState(false);
  const [part1TopicSearch, setPart1TopicSearch] = useState("");
  const [part1SubtopicSearch, setPart1SubtopicSearch] = useState("");
  const [part2TopicSearch, setPart2TopicSearch] = useState("");
  const [part2SubtopicSearch, setPart2SubtopicSearch] = useState("");
  const [generatedContent, setGeneratedContent] = useState<any>(null);

  const { mutate: generateQuestions, isPending: isGenerating } = useGenerateQuestions();
  const { mutate: createSession, isPending: isCreating } = useCreateSimulationSession();
  const router = useRouter();

  const form = useForm<CreateSessionValues>({
    resolver: zodResolver(createSessionSchema),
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

  const selectedPart1Topic = form.watch("part1Topic");
  const selectedPart2Topic = form.watch("part2And3Topic");

  const matchingPart1Key = (Object.keys(IELTS_TOPICS) as IeltsTopicKey[]).find(
    key => IELTS_TOPICS[key].title.en.toLowerCase() === selectedPart1Topic?.toLowerCase() ||
      key.toLowerCase() === selectedPart1Topic?.toLowerCase()
  );

  const matchingPart2Key = (Object.keys(IELTS_TOPICS) as IeltsTopicKey[]).find(
    key => IELTS_TOPICS[key].title.en.toLowerCase() === selectedPart2Topic?.toLowerCase() ||
      key.toLowerCase() === selectedPart2Topic?.toLowerCase()
  );

  const part1Subtopics = matchingPart1Key ? IELTS_TOPICS[matchingPart1Key].vocab : [];
  const part2Subtopics = matchingPart2Key ? IELTS_TOPICS[matchingPart2Key].vocab : [];

  const topicOptions = Object.entries(IELTS_TOPICS).map(([key, data]) => ({
    key,
    ...data
  }));

  const handleGenerateQuestions = () => {
    const values = form.getValues();
    const request: QuestionGenerationRequest = {
      selectedParts: values.selectedParts,
      part1Topic: values.part1Topic,
      part1Subtopic: values.part1Subtopic,
      part2And3Topic: values.part2And3Topic,
      part2And3Subtopic: values.part2And3Subtopic,
    };

    generateQuestions(request, {
      onSuccess: (data) => {
        setGeneratedContent(data.content);
        setStep(3); // Move to review step
      },
    });
  };

  const onSubmit = (values: CreateSessionValues) => {
    const request: CreateSpeakingSimulationSessionRequest = {
      gradingMode: values.gradingMode,
      selectedParts: values.selectedParts,
      questionsSource: QuestionsSource.AI_GENERATED,
      content: generatedContent,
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
        setOpen(false);
        form.reset();
        setStep(1);
        setGeneratedContent(null);
        router.push(`/learning/speaking/simulation/sessions/${data.id}`);
      },
    });
  };

  const renderTopicCombobox = (
    fieldName: "part1Topic" | "part2And3Topic",
    label: string,
    open: boolean,
    setOpen: (open: boolean) => void,
    search: string,
    setSearch: (search: string) => void
  ) => (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className={cn(
                    "justify-between font-normal h-auto py-3",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  {field.value
                    ? (() => {
                      const found = topicOptions.find(t => t.title.en === field.value);
                      return found ? (
                        <div className="flex flex-col items-start text-left">
                          <span className="font-medium">{found.title.en}</span>
                          <span className="text-xs text-muted-foreground">{found.title.vi}</span>
                        </div>
                      ) : field.value;
                    })()
                    : "Chọn hoặc nhập chủ đề..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-[500px] p-0" align="start">
              <Command>
                <CommandInput
                  placeholder="Tìm kiếm chủ đề..."
                  value={search}
                  onValueChange={setSearch}
                />
                <CommandList>
                  <CommandEmpty className="py-2 px-4 text-sm">
                    {search ? (
                      <div className="flex flex-col gap-2">
                        <span className="text-muted-foreground">Không tìm thấy "{search}".</span>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full justify-start font-normal"
                          onClick={() => {
                            form.setValue(fieldName, search);
                            setOpen(false);
                            setSearch("");
                          }}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Sử dụng: <span className="font-semibold ml-1">"{search}"</span>
                        </Button>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Nhập để tìm kiếm.</span>
                    )}
                  </CommandEmpty>
                  <CommandGroup heading="Gợi ý từ IELTS">
                    {topicOptions.map((topic) => (
                      <CommandItem
                        value={`${topic.title.en} ${topic.title.vi}`}
                        key={topic.key}
                        onSelect={() => {
                          form.setValue(fieldName, topic.title.en);
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4 shrink-0",
                            topic.title.en === field.value ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="font-medium">{topic.title.en}</span>
                          <span className="text-xs text-muted-foreground">{topic.title.vi}</span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 px-6 font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all">
          <Plus size={18} strokeWidth={3} />
          Tạo phiên mới
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {step === 1 && "Cấu hình phiên luyện tập"}
            {step === 2 && "Chọn chủ đề và tạo câu hỏi"}
            {step === 3 && "Xác nhận và hoàn tất"}
          </DialogTitle>
          <DialogDescription>
            {step === 1 && "Chọn Parts và chế độ chấm điểm cho phiên luyện tập của bạn."}
            {step === 2 && "AI sẽ tạo câu hỏi dựa trên chủ đề bạn chọn."}
            {step === 3 && "Xem lại và hoàn tất tạo phiên luyện tập."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            {/* Step 1: Configuration */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div>
                  <h3 className="text-sm font-semibold mb-3">Chọn Parts</h3>
                  <PartSelector
                    selectedParts={form.watch("selectedParts")}
                    onChange={(parts) => form.setValue("selectedParts", parts)}
                  />
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-3">Chế độ chấm điểm</h3>
                  <GradingModeSelector
                    value={form.watch("gradingMode")}
                    onChange={(mode) => form.setValue("gradingMode", mode)}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
                  <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                    Hủy bỏ
                  </Button>
                  <Button type="button" onClick={() => setStep(2)}>
                    Tiếp theo
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Topic Selection & AI Generation */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                {form.watch("selectedParts")[1] && (
                  <div className="space-y-4 p-4 rounded-lg bg-secondary/30 border border-border">
                    <h3 className="text-sm font-semibold">Part 1: Introduction & Interview</h3>
                    {renderTopicCombobox(
                      "part1Topic",
                      "Chủ đề chính",
                      openPart1TopicCombo,
                      setOpenPart1TopicCombo,
                      part1TopicSearch,
                      setPart1TopicSearch
                    )}
                    <FormField
                      control={form.control}
                      name="part1Subtopic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chủ đề phụ (Tùy chọn)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Nhập chủ đề phụ..." />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Giúp AI tạo câu hỏi cụ thể hơn
                          </FormDescription>
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {(form.watch("selectedParts")[2] || form.watch("selectedParts")[3]) && (
                  <div className="space-y-4 p-4 rounded-lg bg-secondary/30 border border-border">
                    <h3 className="text-sm font-semibold">Parts 2-3: Cue Card & Discussion</h3>
                    {renderTopicCombobox(
                      "part2And3Topic",
                      "Chủ đề chung",
                      openPart2TopicCombo,
                      setOpenPart2TopicCombo,
                      part2TopicSearch,
                      setPart2TopicSearch
                    )}
                    <FormField
                      control={form.control}
                      name="part2And3Subtopic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chủ đề phụ (Tùy chọn)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Nhập chủ đề phụ..." />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Part 3 sẽ được tạo dựa trên cue card của Part 2
                          </FormDescription>
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
                  <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                    Quay lại
                  </Button>
                  <Button
                    type="button"
                    onClick={handleGenerateQuestions}
                    disabled={isGenerating}
                    className="gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Tạo câu hỏi với AI
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Metadata */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="p-4 rounded-lg bg-success/10 border border-success/30">
                  <p className="text-sm text-success-foreground">
                    ✓ Câu hỏi đã được tạo thành công! Bạn có thể thêm thông tin bổ sung trước khi hoàn tất.
                  </p>
                </div>

                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="source"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nguồn (Tùy chọn)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="VD: AI Generated, Cambridge 17..." />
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
                          <Input {...field} placeholder="Easy, Medium, Hard" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ghi chú (Tùy chọn)</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Thêm ghi chú cá nhân..." rows={3} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
                  <Button type="button" variant="ghost" onClick={() => setStep(2)}>
                    Quay lại
                  </Button>
                  <Button type="submit" disabled={isCreating}>
                    {isCreating ? "Đang tạo..." : "Tạo phiên học"}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
