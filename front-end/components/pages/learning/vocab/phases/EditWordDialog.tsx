"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CEFR_LEVEL_LIST } from '@/lib/constants/vocab';
import { formatIPA, toSentenceCase } from '@/lib/utils';
import { WordEntry } from '@/types/vocab';
import { zodResolver } from '@hookform/resolvers/zod';
import { Languages, Sparkles } from 'lucide-react';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const editWordSchema = z.object({
  word: z.string().min(1, "Từ vựng không được để trống"),
  pos: z.string().optional(),
  transliteration: z.string().optional(),
  topic: z.string().optional(),
  subTopic: z.string().optional(),
  level: z.string().optional(),
  definition: z.object({
    en: z.string().min(1, "Định nghĩa tiếng Anh bắt buộc"),
    vi: z.string().min(1, "Định nghĩa tiếng Việt bắt buộc"),
  }),
  example: z.object({
    en: z.string().optional(),
    vi: z.string().optional(),
  }),
});

interface EditWordDialogProps {
  word: WordEntry;
  onSave: (updatedWord: WordEntry) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditWordDialog: React.FC<EditWordDialogProps> = ({ 
  word, 
  onSave, 
  open, 
  onOpenChange 
}) => {
  const form = useForm<WordEntry>({
    resolver: zodResolver(editWordSchema),
    defaultValues: {
      ...word,
      transliteration: word.transliteration?.replace(/^\/+|\/+$/g, "") || "",
    },
  });

  // Reset form when modal opens with new word
  useEffect(() => {
    if (open) {
        form.reset({
          ...word,
          transliteration: word.transliteration?.replace(/^\/+|\/+$/g, "") || "",
        });
    }
  }, [open, word, form]);

  const onSubmit = (data: WordEntry) => {
    const normalizedData = {
      ...data,
      word: data.word.toLowerCase().trim(),
      pos: data.pos?.toLowerCase().trim(),
      transliteration: formatIPA(data.transliteration || ""),
    };
    onSave(normalizedData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa: {toSentenceCase(word.word)}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chủ đề</FormLabel>
                    <FormControl>
                      <Input placeholder="Chủ đề chính..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subTopic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chủ đề phụ</FormLabel>
                    <FormControl>
                      <Input placeholder="Chủ đề phụ..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trình độ</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "all"}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Trình độ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="all">Mọi trình độ</SelectItem>
                        {CEFR_LEVEL_LIST.map((level) => (
                          <SelectItem key={level.code} value={level.code}>{level.full}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="word" required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel >
                      Từ vựng
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Innovative" 
                        {...field} 
                        onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pos" required
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại từ</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Adjective" 
                        {...field} 
                        onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="transliteration" required
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phiên âm (IPA)</FormLabel>
                  <FormControl>
                    <Input placeholder="/ˈɪnəveɪtɪv/" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column: English Content */}
              <div className="space-y-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
                <h4 className="font-bold text-sm flex items-center gap-2 text-primary">
                  <Languages size={16} /> Content (English)
                </h4>
                
                <FormField
                  control={form.control}
                  name="definition.en" required
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        English Definition
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="English definition..." 
                          className="min-h-[100px] resize-none bg-background shadow-inner"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="example.en"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        English Example
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="English example..." 
                          className="min-h-[100px] resize-none bg-background shadow-inner"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Right Column: Vietnamese Content */}
              <div className="space-y-4 p-4 bg-success/5 rounded-xl border border-success/10">
                <h4 className="font-bold text-sm flex items-center gap-2 text-success">
                  <Sparkles size={16} /> Nội dung (Tiếng Việt)
                </h4>
                
                <FormField
                  control={form.control}
                  name="definition.vi" required
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Định nghĩa tiếng Việt
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Định nghĩa tiếng Việt..." 
                          className="min-h-[100px] resize-none bg-background shadow-inner"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="example.vi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Ví dụ tiếng Việt
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Ví dụ tiếng Việt..." 
                          className="min-h-[100px] resize-none bg-background shadow-inner"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button type="submit">Lưu thay đổi</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
