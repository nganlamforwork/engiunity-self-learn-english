"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WordEntry } from '@/types/vocab';
import { Edit3 } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const editWordSchema = z.object({
  word: z.string().min(1, "Từ vựng không được để trống"),
  pos: z.string().optional(),
  transliteration: z.string().optional(),
  definition: z.object({
    en: z.string().min(1, "Định nghĩa tiếng Anh bắt buộc"),
    vi: z.string().min(1, "Định nghĩa tiếng Việt bắt buộc"),
  }),
  example: z.object({
    en: z.string().min(1, "Ví dụ tiếng Anh bắt buộc"),
    vi: z.string().min(1, "Ví dụ tiếng Việt bắt buộc"),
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
  const { register, handleSubmit, reset, formState: { errors } } = useForm<WordEntry>({
    resolver: zodResolver(editWordSchema),
    defaultValues: word,
  });

  // Reset form when modal opens with new word
  useEffect(() => {
    if (open) {
        reset(word);
    }
  }, [open, word, reset]);

  const onSubmit = (data: WordEntry) => {
    onSave(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa từ vựng</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="word">Từ vựng</Label>
              <Input id="word" {...register('word')} placeholder="e.g. Innovative" />
              {errors.word && <p className="text-red-500 text-xs">{errors.word.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="pos">Loại từ</Label>
              <Input id="pos" {...register('pos')} placeholder="e.g. Adjective" />
            </div>
          </div>

          <div className="space-y-2">
              <Label htmlFor="transliteration">Phiên âm (IPA)</Label>
              <Input id="transliteration" {...register('transliteration')} placeholder="/ˈɪnəveɪtɪv/" />
          </div>

          <div className="grid gap-4 p-4 bg-secondary/20 rounded-lg">
             <h4 className="font-semibold text-sm">Định nghĩa</h4>
             <div className="space-y-2">
                <Label>Tiếng Anh</Label>
                <Textarea {...register('definition.en')} placeholder="English definition..." />
                {errors.definition?.en && <p className="text-red-500 text-xs">{errors.definition.en.message}</p>}
             </div>
             <div className="space-y-2">
                <Label>Tiếng Việt</Label>
                <Textarea {...register('definition.vi')} placeholder="Định nghĩa tiếng Việt..." />
                {errors.definition?.vi && <p className="text-red-500 text-xs">{errors.definition.vi.message}</p>}
             </div>
          </div>

          <div className="grid gap-4 p-4 bg-secondary/20 rounded-lg">
             <h4 className="font-semibold text-sm">Ví dụ</h4>
             <div className="space-y-2">
                <Label>Tiếng Anh</Label>
                <Textarea {...register('example.en')} placeholder="English example..." />
                {errors.example?.en && <p className="text-red-500 text-xs">{errors.example.en.message}</p>}
             </div>
             <div className="space-y-2">
                <Label>Tiếng Việt</Label>
                <Textarea {...register('example.vi')} placeholder="Ví dụ tiếng Việt..." />
                {errors.example?.vi && <p className="text-red-500 text-xs">{errors.example.vi.message}</p>}
             </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
            <Button type="submit">Lưu thay đổi</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
