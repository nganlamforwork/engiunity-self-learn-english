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
import { Button } from '@/components/ui/button';
import { Plus, Info } from 'lucide-react';
import { VocabSourceTag } from '@/types/vocab';
import { useCreateSession } from '@/hooks/features/use-vocab-sessions';
import { Slider } from "@/components/ui/slider";
import { IELTS_TOPICS, IeltsTopicKey } from '@/lib/constants/ielts-topics';
import { cn } from '@/lib/utils';

const createSessionSchema = z.object({
  topic: z.string().min(2, "Chủ đề phải có ít nhất 2 ký tự"),
  subTopic: z.string().optional(),
  level: z.string({
    required_error: "Vui lòng chọn trình độ",
  }),
  sourceTag: z.nativeEnum(VocabSourceTag),
  wordCount: z.number().min(5).max(50),
});

type CreateSessionValues = z.infer<typeof createSessionSchema>;

export const CreateSessionDialog: React.FC = () => {
  const [open, setOpen] = useState(false);
  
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
    },
  });

  const selectedTopicKey = form.watch("topic");
  
  // Find matching IELTS topic key (case-insensitive) to populate subtopics
  // This allows "Education" input to match "EDUCATION" key's subtopics
  const matchingIeltsKey = (Object.keys(IELTS_TOPICS) as IeltsTopicKey[]).find(
    key => IELTS_TOPICS[key].title.toLowerCase() === selectedTopicKey.toLowerCase() || 
           key.toLowerCase() === selectedTopicKey.toLowerCase()
  );

  const subTopics = matchingIeltsKey 
    ? Object.entries(IELTS_TOPICS[matchingIeltsKey].subtopics).flatMap(([_, keywords]) => keywords)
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 px-6 font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all">
          <Plus size={18} strokeWidth={3} />
          Tạo phiên mới
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Thiết lập phiên học</DialogTitle>
          <DialogDescription>
            Nhập chủ đề hoặc chọn từ gợi ý IELTS để cá nhân hóa nội dung học.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            
            {/* Topic Input with Datalist */}
            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chủ đề chính</FormLabel>
                  <FormControl>
                    <div className="relative">
                        <Input 
                            {...field} 
                            placeholder="Nhập hoặc chọn chủ đề (VD: Education)..." 
                            list="ielts-topics-list"
                            className="bg-background"
                        />
                        <datalist id="ielts-topics-list">
                            {Object.values(IELTS_TOPICS).map((topic) => (
                                <option key={topic.title} value={topic.title} />
                            ))}
                        </datalist>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Chọn một chủ đề chung để định hướng nội dung.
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
                    <FormItem>
                        <FormLabel>Chủ đề phụ / Từ khóa (Tùy chọn)</FormLabel>
                        <FormControl>
                        <div className="relative">
                            <Input 
                                {...field} 
                                placeholder="Chi tiết hoặc từ khóa (VD: University)..." 
                                list="ielts-subtopics-list"
                            />
                            {subTopics.length > 0 && (
                                <datalist id="ielts-subtopics-list">
                                    {subTopics.map((sub, idx) => (
                                        <option key={`${sub}-${idx}`} value={sub} />
                                    ))}
                                </datalist>
                            )}
                        </div>
                        </FormControl>
                        <div className="flex gap-2 items-start mt-2 bg-secondary/30 p-2.5 rounded-lg border border-border/50">
                            <Info className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                <strong>Mẹo:</strong> Nhập chủ đề phụ giúp AI tạo từ vựng sát hơn với nhu cầu (ví dụ: "Climate Change" thay vì chỉ "Environment").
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
              name="wordCount"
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
