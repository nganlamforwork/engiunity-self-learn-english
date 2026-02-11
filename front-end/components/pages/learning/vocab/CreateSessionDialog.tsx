import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { Plus, Info, Check, ChevronsUpDown } from 'lucide-react';
import { VocabSourceTag } from '@/types/vocab';
import { useCreateSession } from '@/hooks/features/use-vocab-sessions';
import { Slider } from "@/components/ui/slider";
import { IELTS_TOPICS, IeltsTopicKey } from '@/lib/constants/ielts-topics';
import { cn } from '@/lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const createSessionSchema = z.object({
  topic: z.string().min(2, "Chủ đề phải có ít nhất 2 ký tự"),
  subTopic: z.string().optional(),
  level: z.string({
    required_error: "Vui lòng chọn trình độ",
  }),
  sourceTag: z.nativeEnum(VocabSourceTag),
  wordCount: z.number().min(5).max(50),
  mode: z.enum(["STRICT", "FLEXIBLE"]).optional(),
});

type CreateSessionValues = z.infer<typeof createSessionSchema>;

export const CreateSessionDialog: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [openTopicCombo, setOpenTopicCombo] = useState(false);
  const [openSubTopicCombo, setOpenSubTopicCombo] = useState(false);
  const [topicSearch, setTopicSearch] = useState("");
  const [subTopicSearch, setSubTopicSearch] = useState("");
  
  const { mutate: createSession, isPending } = useCreateSession();
  const router = useRouter();

  const form = useForm<CreateSessionValues>({
    resolver: zodResolver(createSessionSchema),
    defaultValues: {
      topic: "",
      subTopic: "",
      level: "B1",
      sourceTag: VocabSourceTag.VOCAB_AUTO_GEN,
      wordCount: 10,
      mode: "STRICT",
    },
  });

  const selectedTopicKey = form.watch("topic");
  
  // Find matching IELTS topic key (case-insensitive) to populate subtopics
  const matchingIeltsKey = (Object.keys(IELTS_TOPICS) as IeltsTopicKey[]).find(
    key => IELTS_TOPICS[key].title.en.toLowerCase() === selectedTopicKey.toLowerCase() || 
           key.toLowerCase() === selectedTopicKey.toLowerCase()
  );

  const subTopics = matchingIeltsKey 
    ? IELTS_TOPICS[matchingIeltsKey].vocab
    : [];

  const onSubmit = (values: CreateSessionValues) => {
    createSession(values, {
      onSuccess: (data) => {
        setOpen(false);
        form.reset();
        router.push(`/learning/vocabulary/cam-method/sessions/${data.id}`);
      },
    });
  };

  const topicOptions = Object.entries(IELTS_TOPICS).map(([key, data]) => ({
    key,
    ...data
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 px-6 font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all">
          <Plus size={18} strokeWidth={3} />
          Tạo phiên mới
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Thiết lập phiên học</DialogTitle>
          <DialogDescription>
            Nhập chủ đề hoặc chọn từ gợi ý IELTS để cá nhân hóa nội dung học.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            
            {/* Topic Selection via Combobox */}
            <FormField
              control={form.control}
              name="topic"
              required
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Chủ đề chính</FormLabel>
                  <Popover open={openTopicCombo} onOpenChange={setOpenTopicCombo}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openTopicCombo}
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
                            placeholder="Tìm kiếm chủ đề (Tiếng Anh hoặc Việt)..." 
                            value={topicSearch}
                            onValueChange={setTopicSearch}
                        />
                        <CommandList>
                          <CommandEmpty className="py-2 px-4 text-sm">
                                {topicSearch ? (
                                    <div className="flex flex-col gap-2">
                                        <span className="text-muted-foreground">Không tìm thấy chủ đề "{topicSearch}".</span>
                                        <Button 
                                            variant="secondary" 
                                            size="sm" 
                                            className="w-full justify-start font-normal"
                                            onClick={() => {
                                                form.setValue("topic", topicSearch);
                                                setOpenTopicCombo(false);
                                                setTopicSearch(""); // Reset search
                                            }}
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Sử dụng chủ đề: <span className="font-semibold ml-1">"{topicSearch}"</span>
                                        </Button>
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">Nhập để tìm kiếm hoặc tạo mới.</span>
                                )}
                          </CommandEmpty>
                          <CommandGroup heading="Gợi ý từ IELTS">
                            {topicOptions.map((topic) => (
                              <CommandItem
                                value={`${topic.title.en} ${topic.title.vi}`} // Search by both
                                key={topic.key}
                                onSelect={() => {
                                  form.setValue("topic", topic.title.en);
                                  setOpenTopicCombo(false);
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
                  <FormDescription>
                    <span className="text-xs text-muted-foreground">
                        Bạn có thể chọn chủ đề có sẵn hoặc nhập chủ đề bất kỳ để AI tạo nội dung theo ý muốn.
                    </span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sub-Topic Input - Conditional */}
            {selectedTopicKey && selectedTopicKey.length >= 2 && (
               <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <FormField
                    control={form.control}
                    name="subTopic"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Chủ đề phụ / Từ khóa (Tùy chọn)</FormLabel>
                        <Popover open={openSubTopicCombo} onOpenChange={setOpenSubTopicCombo}>
                            <PopoverTrigger asChild>
                                <FormControl>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openSubTopicCombo}
                                    className={cn(
                                        "justify-between font-normal h-auto py-3",
                                        !field.value && "text-muted-foreground"
                                    )}
                                >
                                    {field.value
                                    ? (() => {
                                        // Try to find in current subtopics list first
                                        const found = subTopics.find(s => s.en === field.value);
                                        return found ? (
                                            <div className="flex flex-col items-start text-left">
                                                <span className="font-medium">{found.en}</span>
                                                <span className="text-xs text-muted-foreground">{found.vi}</span>
                                            </div>
                                        ) : field.value;
                                    })()
                                    : "Chọn hoặc nhập từ khóa..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[500px] p-0" align="start">
                                <Command>
                                <CommandInput 
                                    placeholder="Tìm kiếm từ khóa..." 
                                    value={subTopicSearch}
                                    onValueChange={setSubTopicSearch}
                                />
                                <CommandList>
                                    <CommandEmpty className="py-2 px-4 text-sm">
                                        {subTopicSearch ? (
                                            <div className="flex flex-col gap-2">
                                                <span className="text-muted-foreground">Không tìm thấy từ khóa "{subTopicSearch}".</span>
                                                <Button 
                                                    variant="secondary" 
                                                    size="sm" 
                                                    className="w-full justify-start font-normal"
                                                    onClick={() => {
                                                        form.setValue("subTopic", subTopicSearch);
                                                        setOpenSubTopicCombo(false);
                                                        setSubTopicSearch("");
                                                    }}
                                                >
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Sử dụng: <span className="font-semibold ml-1">"{subTopicSearch}"</span>
                                                </Button>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">Nhập để tìm kiếm hoặc thêm mới.</span>
                                        )}
                                    </CommandEmpty>
                                    <CommandGroup heading="Gợi ý liên quan (Vocab)">
                                    {subTopics.map((vocabItem, idx) => (
                                        <CommandItem
                                            value={`${vocabItem.en} ${vocabItem.vi}`}
                                            key={`${vocabItem.en}-${idx}`}
                                            onSelect={() => {
                                                form.setValue("subTopic", vocabItem.en); // Store English value
                                                setOpenSubTopicCombo(false);
                                            }}
                                        >
                                        <Check
                                            className={cn(
                                            "mr-2 h-4 w-4 shrink-0",
                                            vocabItem.en === field.value ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        <div className="flex flex-col">
                                            <span className="font-medium">{vocabItem.en}</span>
                                            <span className="text-xs text-muted-foreground">{vocabItem.vi}</span>
                                        </div>
                                        </CommandItem>
                                    ))}
                                    </CommandGroup>
                                </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        
                        <div className="flex gap-2 items-start mt-2 bg-secondary/30 p-2.5 rounded-lg border border-border/50">
                            <Info className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                <strong>Mẹo:</strong> Chọn từ khóa cụ thể giúp AI tạo nội dung sát thực tế hơn.
                            </p>
                        </div>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="level"
                required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trình độ</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trình độ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="A1">A1 - Beginner</SelectItem>
                        <SelectItem value="A2">A2 - Elementary</SelectItem>
                        <SelectItem value="B1">B1 - Intermediate</SelectItem>
                        <SelectItem value="B2">B2 - Upper Intermediate</SelectItem>
                        <SelectItem value="C1">C1 - Advanced</SelectItem>
                        <SelectItem value="C2">C2 - Proficiency</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sourceTag"
                required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nguồn từ vựng</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn nguồn" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={VocabSourceTag.VOCAB_AUTO_GEN}>AI Tự động</SelectItem>
                        <SelectItem value={VocabSourceTag.VOCAB_MANUAL}>Thủ công</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="mode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chế độ học</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid gap-4 sm:grid-cols-2"
                    >
                      <FormItem className="space-y-0">
                         <FormLabel className="sr-only">Nghiêm ngặt</FormLabel>
                         <FormControl>
                           <RadioGroupItem value="STRICT" id="STRICT" className="peer sr-only" />
                         </FormControl>
                         <Label
                            htmlFor="STRICT"
                            className="flex flex-col items-start justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 [&:has([data-state=checked])]:border-primary transition-all cursor-pointer h-full"
                          >
                            <span className="text-base font-semibold mb-1">Nghiêm ngặt (Strict)</span>
                            <span className="text-sm text-muted-foreground leading-snug">
                                Ưu tiên nhu cầu muốn học từ mới, tránh ~80% trùng lặp.
                            </span>
                          </Label>
                      </FormItem>

                      <FormItem className="space-y-0">
                         <FormLabel className="sr-only">Linh hoạt</FormLabel>
                         <FormControl>
                           <RadioGroupItem value="FLEXIBLE" id="FLEXIBLE" className="peer sr-only" />
                         </FormControl>
                         <Label
                            htmlFor="FLEXIBLE"
                            className="flex flex-col items-start justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 [&:has([data-state=checked])]:border-primary transition-all cursor-pointer h-full"
                          >
                            <span className="text-base font-semibold mb-1">Linh hoạt (Flexible)</span>
                            <span className="text-sm text-muted-foreground leading-snug">
                                Cho phép lặp lại từ cũ để ôn tập, mở rộng ngữ cảnh.
                            </span>
                          </Label>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="wordCount"
              required
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between mb-2">
                    <FormLabel>Số lượng từ vựng</FormLabel>
                    <span className="text-sm font-medium bg-secondary px-2 py-0.5 rounded-md min-w-[30px] text-center">
                      {field.value}
                    </span>
                  </div>
                  <FormControl>
                    <Slider
                      min={5}
                      max={50}
                      step={5}
                      defaultValue={[field.value]}
                      onValueChange={(vals: number[]) => field.onChange(vals[0])}
                      className="py-2"
                    />
                  </FormControl>
                  <div className="flex justify-between text-xs text-muted-foreground px-1">
                    <span>5 từ</span>
                    <span>50 từ</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-border/40">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Hủy bỏ
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Đang tạo..." : "Tạo phiên học"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
