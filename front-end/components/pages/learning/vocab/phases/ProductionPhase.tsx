"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, VocabProductionHistory, VocabAnalysis } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TTSButton } from '@/components/ui/tts-button';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { 
  PenTool, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  History,
  Sparkles,
  Trophy,
  ChevronRight,
  ArrowLeft,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Clock
} from 'lucide-react';
import { 
  useSubmitWriting, 
  useCompleteSession,
  useProductionHistory
} from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { SessionPhase } from '@/types/vocab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { InteractiveNarrative } from "@/components/ui/interactive-narrative";

import { useRouter } from 'next/navigation';
import { PhaseNavigationHeader } from './PhaseNavigationHeader';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

interface ProductionPhaseProps {
  session: VocabSessionResponse;
}

const wrapKeywords = (text: string, words: { word: string }[]) => {
    let processedText = text;
    // Sort words by length descending to avoid partial matching (e.g., "book" before "booking")
    const sortedWords = [...words].sort((a, b) => b.word.length - a.word.length);
    
    sortedWords.forEach(({ word }) => {
        // Only wrap if not already wrapped
        // Use word boundary to avoid matching inside other words
        // Case insensitive match
        const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(?<!\\*\\*)\\b(${escapedWord})\\b(?!\\*\\*)`, 'gi');
        processedText = processedText.replace(regex, '**$1**');
    });
    return processedText;
};

const formSchema = z.object({
  userParagraph: z.string()
    .min(20, "Tối thiểu 20 từ để AI có thể đánh giá chính xác.")
    .max(3000, "Đoạn văn quá dài (giới hạn khoảng 500 từ).")
    .refine((val) => val.split(/\s+/).filter(Boolean).length >= 20, {
      message: "Tối thiểu 20 từ để AI có thể đánh giá cực kỳ chính xác.",
    }),
});

type FormValues = z.infer<typeof formSchema>;

export const ProductionPhase: React.FC<ProductionPhaseProps> = ({ session }) => {
  const { id, content } = session;
  const { words } = content;
  
  const [activeTab, setActiveTab] = useState('writing');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const router = useRouter();
  const { data: history = [], isLoading: isHistoryLoading, refetch: refetchHistory } = useProductionHistory(id);
  
  const submitMutation = useSubmitWriting();
  const completeMutation = useCompleteSession();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userParagraph: "",
    },
  });

  const { watch, setValue } = form;
  const draft = watch("userParagraph");

  const lastAttempt = history.length > 0 
    ? history[history.length - 1] 
    : null;

  const onSubmit = (values: FormValues) => {
    const processedParagraph = wrapKeywords(values.userParagraph, words);
    submitMutation.mutate({ id, userParagraph: processedParagraph }, {
        onSuccess: () => {
            form.reset();
            refetchHistory();
            setActiveTab('history');
        }
    });
  };

  const handleComplete = () => {
    completeMutation.mutate(id, {
        onSuccess: () => {
             router.push(`/learning/vocabulary/cam-method/sessions/${id}`);
        }
    });
  };

  // Calculate word usage
  const usedWordsCount = words.filter(word => 
    draft.toLowerCase().includes(word.word.toLowerCase())
  ).length;
  const usagePercentage = Math.round((usedWordsCount / words.length) * 100);

  return (
    <div className="space-y-6 mx-auto pb-20">
      <PhaseNavigationHeader 
        phase={SessionPhase.PRODUCTION}
        sessionId={id}
        onNext={handleComplete}
        nextLoading={completeMutation.isPending}
        nextDisabled={!lastAttempt || lastAttempt.aiEvaluation.score < 50}
        nextLabel="Hoàn thành phiên học"
      />

      <div className="flex flex-col lg:flex-row items-stretch transition-all duration-500 ease-in-out gap-6">
        
        {/* Left Column: Writing Area & History Tabs */}
        <div className="flex-1 min-w-0 space-y-6">
          {history.length > 0 ? (
            <Tabs defaultValue="writing" className="w-full" value={activeTab} onValueChange={setActiveTab}>
              <div className="flex items-center justify-between mb-4 px-1">
                <TabsList className="bg-muted/50 p-1">
                  <TabsTrigger value="writing" className="px-6 py-2 gap-2">
                    <PenTool size={14} /> Thử thách mới
                  </TabsTrigger>
                  <TabsTrigger value="history" className="px-6 py-2 gap-2">
                    <History size={14} /> Lịch sử đánh giá ({history.length})
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="writing" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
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
                                <div className={cn(
                                    "text-xs font-medium px-2 py-1 rounded-md transition-colors",
                                    draft.split(/\s+/).filter(Boolean).length > 500 ? "bg-warning/10 text-warning" : 
                                    draft.split(/\s+/).filter(Boolean).length < 20 ? "bg-muted text-muted-foreground" : 
                                    "bg-success/10 text-success"
                                )}>
                                    {draft.split(/\s+/).filter(Boolean).length} từ 
                                    {draft.split(/\s+/).filter(Boolean).length < 20 && " (Tối thiểu 20)"}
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
                                          className="min-h-[300px] text-base resize-none focus-visible:ring-primary/30 p-5 leading-relaxed bg-muted/30 dark:bg-muted/10 border-border/40 selection:bg-primary/20"
                                          disabled={submitMutation.isPending}
                                      />
                                    </FormControl>
                                    <FormMessage className="text-xs font-medium" />
                                  </FormItem>
                                )}
                              />
                            </div>
                            
                            <div className="space-y-4">
                                <div className="space-y-2 px-1">
                                    <div className="flex justify-between text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">
                                        <span>Độ phủ từ vựng</span>
                                        <span className="text-primary">{usedWordsCount}/{words.length} từ</span>
                                    </div>
                                    <Progress value={usagePercentage} className="h-2 bg-muted/50" />
                                </div>
                                
                                <Button 
                                    type="submit"
                                    size="lg" 
                                    variant="brandPrimary"
                                    className="w-full font-black text-base py-7 shadow-xl shadow-brand-primary/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                                    isLoading={submitMutation.isPending}
                                    startIcon={!submitMutation.isPending && <Sparkles size={18} />}
                                >
                                    {submitMutation.isPending ? "Đang đánh giá với AI..." : "Chấm điểm ngay"}
                                </Button>
                            </div>
                          </form>
                        </Form>
                    </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
                <HistorySection history={history} />
              </TabsContent>
            </Tabs>
          ) : (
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
                            <div className={cn(
                                "text-xs font-medium px-2 py-1 rounded-md transition-colors",
                                draft.split(/\s+/).filter(Boolean).length > 500 ? "bg-warning/10 text-warning" : 
                                draft.split(/\s+/).filter(Boolean).length < 20 ? "bg-muted text-muted-foreground" : 
                                "bg-success/10 text-success"
                            )}>
                                {draft.split(/\s+/).filter(Boolean).length} từ 
                                {draft.split(/\s+/).filter(Boolean).length < 20 && " (Tối thiểu 20)"}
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
                                      className="min-h-[300px] text-base resize-none focus-visible:ring-primary/30 p-5 leading-relaxed bg-muted/30 dark:bg-muted/10 border-border/40 selection:bg-primary/20"
                                      disabled={submitMutation.isPending}
                                  />
                                </FormControl>
                                <FormMessage className="text-xs font-medium" />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="space-y-4">
                            <div className="space-y-2 px-1">
                                <div className="flex justify-between text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">
                                    <span>Độ phủ từ vựng</span>
                                    <span className="text-primary">{usedWordsCount}/{words.length} từ</span>
                                </div>
                                <Progress value={usagePercentage} className="h-2 bg-muted/50" />
                            </div>
                            
                            <Button 
                                type="submit"
                                size="lg" 
                                className="w-full font-black text-base py-7 shadow-xl shadow-brand-primary/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                                isLoading={submitMutation.isPending}
                                startIcon={!submitMutation.isPending && <Sparkles size={18} />}
                            >
                                {submitMutation.isPending ? "Đang đánh giá với AI..." : "Chấm điểm ngay"}
                            </Button>
                        </div>
                      </form>
                    </Form>
                </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Reference Panel */}
        <div className={cn(
            "space-y-6 flex flex-col h-full transition-all duration-500 ease-in-out shrink-0",
            (isSidebarOpen && activeTab === 'writing') ? "w-full lg:w-[350px] xl:w-[400px] opacity-100 translate-x-0 ml-0 lg:ml-6" : "w-0 opacity-0 overflow-hidden ml-0"
        )}>
          <Card className="sticky top-20 border-border/40">
            <CardHeader className="py-4 border-b border-border/40">
              <CardTitle className="text-base flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-foreground"
                        onClick={() => setIsSidebarOpen(false)}
                        title="Thu gọn"
                    >
                        <PanelRightClose size={16} />
                    </Button>
                    <span>Danh sách từ vựng</span>
                    <Badge variant="secondary" className="bg-muted text-muted-foreground border-none px-2 py-0 h-5 text-xs font-medium">{words.length} từ</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <ScrollArea className="h-[500px] px-4 pb-4">
                  <div className="space-y-3 pt-4">
                    {words.map((word, i) => {
                         const isUsed = draft.toLowerCase().includes(word.word.toLowerCase());
                         
                         return (
                            <div 
                                key={i} 
                                className={cn(
                                    "p-3 rounded-xl border transition-all duration-300",
                                    isUsed 
                                        ? "bg-emerald-500/5 border-emerald-500/20 shadow-[0_0_15px_-5px_rgba(16,185,129,0.1)] dark:bg-emerald-500/10 dark:border-emerald-500/30" 
                                        : "bg-muted/30 border-transparent text-muted-foreground dark:bg-muted/5"
                                )}
                            >
                                <div className="flex items-start justify-between mb-1 gap-2">
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "font-bold text-sm",
                                                isUsed ? "text-emerald-600 dark:text-emerald-400" : "text-foreground/70"
                                            )}>
                                                {word.word}
                                            </span>
                                            {word.pos && (
                                                <WordPOSTag pos={word.pos} variant="solid" className="py-0.5 text-xs h-fit opacity-70" />
                                            )}

                                        <TTSButton text={word.word} size={14} className="opacity-50 hover:opacity-100" />
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-1">{word.definition.vi}</p>
                                    </div>
                                        {isUsed && <CheckCircle2 size={16} className="text-emerald-500 animate-in zoom-in-50 duration-300" />}
                                </div>
                            </div>
                         );
                    })}
                  </div>
               </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AICard: React.FC<any> = ({ lastAttempt }) => (
        <div className="space-y-4 p-6">
            <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-bold text-muted-foreground px-1">
                    <Sparkles size={14} className="text-emerald-500" /> Nhận xét tổng quan
                </h4>
                <div className="relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/30 rounded-full" />
                    <p className="text-sm leading-relaxed text-foreground/80 pl-5 py-1">
                        {lastAttempt.aiEvaluation.overallFeedback}
                    </p>
                </div>
            </div>
            <div className="space-y-3">
                    <h4 className="text-sm font-bold text-primary"> Lưu ý ngữ pháp
                    </h4>
                    <div className="space-y-2">
                        {lastAttempt.aiEvaluation.grammarNotes.length > 0 ? (
                            <ul className="space-y-1.5">
                                {lastAttempt.aiEvaluation.grammarNotes.map((note: string, i: number) => (
                                    <li key={i} className="text-muted-foreground flex gap-2">
                                        <span className="text-primary font-bold">•</span>
                                        <span>{note}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm italic text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 size={16} /> <span>Không phát hiện lỗi ngữ pháp nghiêm trọng.</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-3">
                    <h4 className="text-sm font-bold text-primary"> Phân tích từ vựng
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {lastAttempt.aiEvaluation.vocabAnalysis.map((item: VocabAnalysis, i: number) => (
                            <VocabAnalysisItem key={i} item={item} />
                        ))}
                    </div>
                </div>
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-6">
                    {/* Original vs Refined Comparison */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-bold text-primary"> Bản viết gốc của bạn
                        </h4>
                        <div className="p-4 rounded-xl border bg-muted/30">
                             <InteractiveNarrative 
                                text={lastAttempt.userParagraph} 
                                variant="simple" 
                             />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-sm font-bold text-primary"> Bản viết đầy đủ (English Refined)
                        </h4>
                        <div className="p-4 rounded-xl border bg-muted/30">
                            <InteractiveNarrative 
                                text={lastAttempt.aiEvaluation.refinedVersion.text} 
                                words={lastAttempt.wordsUsed || []}
                                variant="simple" 
                            />
                        </div>
                    </div>
                </div>
                
                <div>
                    <h5 className="text-xs font-bold text-primary mb-2">Điểm hay từ bài mẫu:</h5>
                    <ul className="space-y-1.5">
                        {lastAttempt.aiEvaluation.refinedVersion.improvements.map((improvement: string, i: number) => (
                            <li key={i} className="text-xs text-muted-foreground flex gap-2">
                                <span className="text-primary font-bold">•</span>
                                <span>{improvement}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

        </div>
);

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const HistorySection: React.FC<any> = ({ history }) => {
    const [expandedItem, setExpandedItem] = useState<string | undefined>(`item-0`);
    
    return (
        <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
            <Accordion 
                type="single" 
                collapsible 
                value={expandedItem} 
                onValueChange={setExpandedItem}
                className="space-y-3"
            >
                {[...history].reverse().map((attempt: VocabProductionHistory, index: number) => {
                    const itemId = `item-${index}`;
                    const isExpanded = expandedItem === itemId;
                    
                    return (
                        <AccordionItem 
                            key={attempt.id || index} 
                            value={itemId}
                            className="rounded-xl border"
                        >
                            <AccordionTrigger className="hover:no-underline p-0 px-5 py-4">
                                <div className="flex items-center justify-between w-full pr-4">
                                    <div className="flex items-center gap-4">
                                        {/* Horizontal Attempt Counter */}
                                        <div className="flex items-center gap-2 text-md px-3 py-1.5 bg-muted rounded-lg border border-border/40 shadow-sm group-hover:bg-primary/5 transition-colors">
                                            <span className="font-medium text-muted-foreground">Lần</span>
                                            <span className="font-black text-foreground"> {attempt.attemptIndex} </span>
                                        </div>

                                        {/* Prominent Score */}
                                        <div className={cn(
                                            "text-lg font-black",
                                            attempt.aiEvaluation.score >= 80 ? "text-emerald-600" :
                                            attempt.aiEvaluation.score >= 50 ? "text-amber-600" :
                                            "text-red-600"
                                        )}>
                                            {attempt.aiEvaluation.score} điểm
                                        </div>

                                        {/* Readable Time */}
                                        <div className="flex items-center gap-1 text-sm">
                                            <Clock size={14} className="opacity-50" />
                                            <span className="font-bold opacity-50 mr-1">Nộp lúc:</span>
                                            <span>
                                                {new Date(attempt.createdAt).toLocaleTimeString('vi-VN', {  
                                                    hour: '2-digit', minute: '2-digit'
                                                })}
                                            </span>
                                            <span className="mx-1">-</span>
                                            <span>
                                                {new Date(attempt.createdAt).toLocaleDateString('vi-VN', { 
                                                    day: '2-digit', month: '2-digit', year: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0 border-t border-border/40">
                                <AICard lastAttempt={attempt} />
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
        </div>
    );
};

const VocabAnalysisItem: React.FC<{ item: VocabAnalysis }> = ({ item }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const used = item.used;
    const correctContext = item.correctContext;

    return (
        <div 
            className={cn(
                "p-3 rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden group",
                used 
                    ? correctContext 
                        ? "bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40" 
                        : "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40"
                    : "bg-muted/30 border-dashed border-muted-foreground/20 opacity-60 hover:opacity-100"
            )}
            onClick={() => used && setIsExpanded(!isExpanded)}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">{item.word}</span>
                </div>
                {used ? (
                    <div className="flex items-center gap-2">
                        {correctContext ? (
                            <CheckCircle2 size={14} className="text-emerald-500" />
                        ) : (
                            <AlertCircle size={14} className="text-amber-500" />
                        )}
                        <ChevronRight 
                            size={12} 
                            className={cn(
                                "text-muted-foreground/50 transition-transform duration-300",
                                isExpanded && "rotate-90"
                            )} 
                        />
                    </div>
                ) : (
                    <Badge variant="secondary">Chưa dùng</Badge>
                )}
            </div>

            {used && isExpanded && (
                <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    {item.userSentence && (
                            <HighlightedText 
                                text={`"${item.userSentence}"`}
                                byAsterisks
                                variant="ghost"
                                className="text-xs italic"
                            />
                    )}
                    
                    <div className="space-y-2">
                        <div className="space-y-1">
                            <p className="text-xs font-bold">Phản hồi</p>
                                <HighlightedText 
                                    text={item.comment}
                                    byAsterisks
                                    variant="ghost"
                                    className="text-xs text-muted-foreground"
                                /> 
                        </div>
                        {item.suggestion && (
                            <div className="space-y-1">
                                <p className="text-xs font-bold">AI Gợi ý</p>
                                    <HighlightedText 
                                        text={item.suggestion}
                                        byAsterisks
                                        variant="ghost"
                                        className="text-xs text-muted-foreground"
                                    />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
