"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage
} from "@/components/ui/form";
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { PanelRightOpen, PenTool, Save, Sparkles } from 'lucide-react';
import React from 'react';
import { UseFormReturn } from "react-hook-form";
import { FormValues } from './schema';

interface WritingAreaProps {
  form: UseFormReturn<FormValues>;
  onSubmit: (values: FormValues) => void;
  isPending: boolean;
  draft: string;
  wordsLength: number;
  usedWordsCount: number;
  usagePercentage: number;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt?: Date | null;
  onSave?: () => void;
  isDirty?: boolean;
}

export const WritingArea: React.FC<WritingAreaProps> = ({
  form,
  onSubmit,
  isPending,
  draft,
  wordsLength,
  usedWordsCount,
  usagePercentage,
  isSidebarOpen,
  setIsSidebarOpen,
  saveStatus = 'idle',
  lastSavedAt,
  onSave,
  isDirty = false,
}) => {
  const wordCount = draft.split(/\s+/).filter(Boolean).length;

  return (
    <div className="flex-1 min-w-0 space-y-6 w-full">
      <Card className="relative group/card overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-primary animate-pulse"/>
                <CardTitle className="text-lg font-bold">Thực hành Viết Sáng tạo</CardTitle>
              </div>
              <CardDescription className="max-w-2xl leading-relaxed">
                Vận dụng linh hoạt các từ vựng đã học vào đoạn văn. Đừng lo lắng về lỗi sai, AI sẽ đồng hành và giúp bạn hoàn thiện từng câu chữ.
              </CardDescription>
            </div>
            {!isSidebarOpen && (
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-primary transition-colors h-9 w-9"
                onClick={() => setIsSidebarOpen(true)}
                title="Hiện danh sách từ"
              >
                <PanelRightOpen size={20} />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-0">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                    <PenTool size={14} className="text-primary/70" />
                    Nội dung bài viết
                  </label>
                  <div className="flex items-center gap-3">
                    {saveStatus !== 'idle' && (
                      <div className={cn(
                        "text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded flex items-center gap-1.5 transition-all duration-300",
                        saveStatus === 'saving' && "text-primary animate-pulse",
                        saveStatus === 'saved' && "text-success",
                        saveStatus === 'error' && "text-destructive"
                      )}>
                        {saveStatus === 'saving' && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />}
                        {saveStatus === 'saving' ? "Đang lưu..." : 
                         saveStatus === 'saved' ? `Đã lưu ${lastSavedAt ? lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}` : 
                         "Lỗi lưu!"}
                      </div>
                    )}
                    <div className={cn(
                      "text-xs font-medium px-2 py-1 rounded-md transition-colors",
                      wordCount > 500 ? "bg-warning/10 text-warning" : 
                      wordCount < 20 ? "bg-muted text-muted-foreground" : 
                      "bg-success/10 text-success"
                    )}>
                      {wordCount} từ 
                      {wordCount < 20 && " (Tối thiểu 20)"}
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-2 font-bold text-xs"
                      onClick={onSave}
                      disabled={saveStatus === 'saving' || !isDirty}
                    >
                      <Save size={14} className={saveStatus === 'saving' ? "animate-spin" : ""} />
                      Lưu nháp
                    </Button>
                  </div>
                </div>
                
                <FormField
                  control={form.control}
                  name="userParagraph"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Nhập đoạn văn của bạn tại đây..."
                          className="min-h-[300px] text-base resize-none focus-visible:ring-primary/30 p-5 leading-relaxed bg-muted/30 dark:bg-muted/10 border-border/40 selection:bg-primary-subtle"
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage className="text-xs font-medium" />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2 px-1">
                  <div className="flex justify-between text-xs font-medium text-muted-foreground">
                    <span>Độ phủ từ vựng</span>
                    <span className="text-primary">{usedWordsCount}/{wordsLength} từ</span>
                  </div>
                  <Progress value={usagePercentage} className="h-2 bg-muted/50" />
                </div>
                
                <Button 
                  type="submit"
                  size="lg" 
                  variant="brandPrimary"
                  className="w-full font-black text-base py-7 shadow-xl shadow-brand-primary/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                  isLoading={isPending}
                  startIcon={!isPending && <Sparkles size={18} />}
                >
                  {isPending ? "Đang đánh giá với AI..." : "Chấm điểm ngay"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};
