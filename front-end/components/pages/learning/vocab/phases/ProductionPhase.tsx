"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, VocabProductionHistory, VocabAnalysis } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TTSButton } from '@/components/ui/tts-button';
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
  PanelRightOpen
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

import { useRouter } from 'next/navigation';
import { PhaseNavigationHeader } from './PhaseNavigationHeader';

interface ProductionPhaseProps {
  session: VocabSessionResponse;
}

export const ProductionPhase: React.FC<ProductionPhaseProps> = ({ session }) => {
  const { id, content, config } = session;
  const { words, productionHistory = [] } = content;
  const router = useRouter();
  
  const [draft, setDraft] = useState('');
  const [activeTab, setActiveTab] = useState('writing');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const { data: history = [], isLoading: isHistoryLoading, refetch: refetchHistory } = useProductionHistory(id);
  
  const submitMutation = useSubmitWriting();
  const completeMutation = useCompleteSession();

  const lastAttempt = history.length > 0 
    ? history[history.length - 1] 
    : null;

  const handleSubmit = () => {
    if (!draft.trim()) return;

    // Send draft as is to avoid interfering with AI detection
    let processedDraft = draft;

    submitMutation.mutate({ id, userParagraph: processedDraft }, {
        onSuccess: () => {
            setDraft('');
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

  const currentPhaseIndex = Object.values(SessionPhase).indexOf(SessionPhase.PRODUCTION);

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
              <div className="flex items-center justify-between mb-4">
                <TabsList className="bg-muted/50 p-1">
                  <TabsTrigger value="writing" className="px-6 py-2 gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <PenTool size={14} /> Thử thách mới
                  </TabsTrigger>
                  <TabsTrigger value="history" className="px-6 py-2 gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <History size={14} /> Lịch sử đánh giá ({history.length})
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="writing" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
                <Card className="shadow-sm relative group/card">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <PenTool size={18} className="text-primary"/>
                                    <CardTitle className="text-lg">Nội dung bài viết</CardTitle>
                                </div>
                                <CardDescription>
                                    Hãy vận dụng những từ vựng mới để viết thành một đoạn văn ngắn. Đây là cách tốt nhất để biến lý thuyết thành kỹ năng thực tế. Đừng ngại mắc lỗi, bởi giá trị nằm ở chính quá trình tư duy của bạn.
                                </CardDescription>
                            </div>
                            {!isSidebarOpen && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 absolute right-4 top-4 text-muted-foreground hover:text-primary"
                                    onClick={() => setIsSidebarOpen(true)}
                                    title="Hiện danh sách từ"
                                >
                                    <PanelRightOpen size={20} />
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-muted-foreground">Draft Content</span>
                            <span className={cn(
                                "font-medium",
                                draft.split(/\s+/).filter(Boolean).length > 500 ? "text-warning" : draft.split(/\s+/).filter(Boolean).length < 20 ? "text-warning" : "text-muted-foreground"
                            )}>
                                {draft.split(/\s+/).filter(Boolean).length} từ {draft.split(/\s+/).filter(Boolean).length > 500 ? "(Quá dài)" : draft.split(/\s+/).filter(Boolean).length < 20 ? "(Tối thiểu 20 từ)" : ""}
                            </span>
                        </div>
                        <Textarea
                            placeholder="Start writing here..."
                            className="min-h-[300px] text-base resize-none focus-visible:ring-primary/20 p-4 leading-relaxed bg-muted/20 border-border/60"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            disabled={submitMutation.isPending}
                        />
                        
                        <div className="flex flex-col gap-4 pt-2">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                                    <span>Độ phủ từ vựng</span>
                                    <span>{usedWordsCount}/{words.length} từ</span>
                                </div>
                                <Progress value={usagePercentage} className="h-2" />
                            </div>
                            
                            <Button 
                                size="md" 
                                variant="brandPrimary"
                                className="w-full font-bold"
                                onClick={handleSubmit}
                                disabled={submitMutation.isPending || !draft.trim() || draft.split(/\s+/).filter(Boolean).length < 20}
                                startIcon={!submitMutation.isPending && <Sparkles />}
                            >
                                {submitMutation.isPending ? "Đang chấm điểm..." : "Đánh giá với AI"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
                <HistorySection history={history} handleComplete={handleComplete} completeLoading={completeMutation.isPending} />
              </TabsContent>
            </Tabs>
          ) : (
            <Card className="shadow-sm relative group/card">
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                                <PenTool size={18} className="text-primary"/>
                                <CardTitle className="text-lg">Nội dung bài viết</CardTitle>
                            </div>
                            <CardDescription>
                                Hãy vận dụng những từ vựng mới để viết thành một đoạn văn ngắn. Đây là cách tốt nhất để biến lý thuyết thành kỹ năng thực tế. Đừng ngại mắc lỗi, bởi giá trị nằm ở chính quá trình tư duy của bạn.
                            </CardDescription>
                        </div>
                        {!isSidebarOpen && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 absolute right-4 top-4 text-muted-foreground hover:text-primary"
                                onClick={() => setIsSidebarOpen(true)}
                                title="Hiện danh sách từ"
                            >
                                <PanelRightOpen size={20} />
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-muted-foreground">Draft Content</span>
                        <span className={cn(
                            "font-medium",
                            draft.split(/\s+/).filter(Boolean).length > 500 ? "text-warning" : draft.split(/\s+/).filter(Boolean).length < 20 ? "text-warning" : "text-muted-foreground"
                        )}>
                            {draft.split(/\s+/).filter(Boolean).length} từ {draft.split(/\s+/).filter(Boolean).length > 500 ? "(Quá dài)" : draft.split(/\s+/).filter(Boolean).length < 20 ? "(Tối thiểu 20 từ)" : ""}
                        </span>
                    </div>
                    <Textarea
                        placeholder="Start writing here..."
                        className="min-h-[300px] text-base resize-none focus-visible:ring-primary/20 p-4 leading-relaxed bg-muted/20 border-border/60"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        disabled={submitMutation.isPending}
                    />
                    
                    <div className="flex flex-col gap-4 pt-2">
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-medium text-muted-foreground">
                                <span>Độ phủ từ vựng</span>
                                <span>{usedWordsCount}/{words.length} từ</span>
                            </div>
                            <Progress value={usagePercentage} className="h-2" />
                        </div>
                        
                        <Button 
                            size="md" 
                            variant="brandPrimary"
                            className="w-full font-bold"
                            onClick={handleSubmit}
                            disabled={submitMutation.isPending || !draft.trim() || draft.split(/\s+/).filter(Boolean).length < 20}
                            startIcon={!submitMutation.isPending && <Sparkles />}
                        >
                            {submitMutation.isPending ? "Đang chấm điểm..." : "Đánh giá với AI"}
                        </Button>
                    </div>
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
                    <Badge variant="secondary" className="bg-muted text-muted-foreground border-none px-2 py-0 h-5 text-[10px]">{words.length} từ</Badge>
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
                                                <WordPOSTag pos={word.pos} variant="solid" className="py-0.5 text-[10px] h-fit opacity-70" />
                                            )}

                                        <TTSButton text={word.word} size={14} className="opacity-50 hover:opacity-100" />
                                        </div>
                                        <p className="text-[11px] text-muted-foreground line-clamp-1">{word.definition.vi}</p>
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

const AICard: React.FC<any> = ({ lastAttempt, handleComplete, completeLoading }) => (
    <Card className="animate-in fade-in zoom-in-95 duration-500 overflow-hidden border-emerald-500/20 bg-emerald-500/[0.02] dark:bg-emerald-500/[0.05]">
        <CardHeader className="flex flex-row items-center justify-between py-5 px-6 border-b border-emerald-500/10">
            <div className="flex items-center gap-3">
                <div className="flex flex-col items-center justify-center bg-emerald-500 text-white rounded-lg w-12 h-12 shadow-md shadow-emerald-500/20">
                    <span className="text-[9px] uppercase font-black leading-none opacity-80 mb-0.5">Lần</span>
                    <span className="text-xl font-black leading-none">{lastAttempt.attemptIndex}</span>
                </div>
                <div>
                    <CardTitle className="text-lg font-bold text-foreground">Phân tích chuyên sâu từ AI</CardTitle>
                    <CardDescription className="text-xs">Dựa trên tiêu chí CAM Method</CardDescription>
                </div>
            </div>
            <div className="text-right">
                <div className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Điểm đánh giá</div>
                <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                    {lastAttempt.aiEvaluation.score}
                </div>
            </div>
        </CardHeader>
        <CardContent className="space-y-8 p-6">
            <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-[11px] font-black text-muted-foreground uppercase tracking-widest">
                    <Sparkles size={14} className="text-emerald-500" /> Nhận xét tổng quan
                </h4>
                <div className="relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/30 rounded-full" />
                    <p className="text-sm leading-relaxed text-foreground/80 pl-5 py-1">
                        {lastAttempt.aiEvaluation.overallFeedback}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h4 className="flex items-center gap-2 text-[11px] font-black text-muted-foreground uppercase tracking-widest">
                        <AlertCircle size={14} className="text-orange-500" /> Lưu ý ngữ pháp
                    </h4>
                    <div className="space-y-2">
                        {lastAttempt.aiEvaluation.grammarNotes.length > 0 ? (
                            lastAttempt.aiEvaluation.grammarNotes.map((note: string, i: number) => (
                                <div key={i} className="group flex gap-3 p-3 bg-background/50 border border-border/40 rounded-xl text-sm transition-colors hover:border-orange-500/30">
                                    <div className="w-5 h-5 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0">
                                        <span className="text-orange-500 font-bold text-[10px]">!</span>
                                    </div>
                                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">{note}</span>
                                </div>
                            ))
                        ) : (
                            <div className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm italic text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 size={16} /> <span>Không phát hiện lỗi ngữ pháp nghiêm trọng.</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    <h4 className="flex items-center gap-2 text-[11px] font-black text-muted-foreground uppercase tracking-widest">
                        <Trophy size={14} className="text-amber-500" /> Phân tích từ vựng
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {lastAttempt.aiEvaluation.vocabAnalysis.map((item: any, i: number) => {
                            // Support both field naming conventions (isUsed/used, isCorrectContext/correctContext)
                            const used = item.used !== undefined ? item.used : item.isUsed;
                            const correctContext = item.correctContext !== undefined ? item.correctContext : item.isCorrectContext;
                            
                            return (
                                <div key={i} className={cn(
                                    "p-3 rounded-xl border text-sm transition-all",
                                    used 
                                        ? correctContext ? "bg-emerald-500/10 border-emerald-500/20" : "bg-amber-500/10 border-amber-500/20"
                                        : "bg-muted/30 border-transparent opacity-60"
                                )}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-bold text-xs">{item.word}</span>
                                        {used && (
                                            correctContext 
                                                ? <CheckCircle2 size={12} className="text-emerald-500" />
                                                : <AlertCircle size={12} className="text-amber-500" />
                                        )}
                                    </div>
                                    {used ? (
                                        <p className="text-[10px] text-muted-foreground leading-tight line-clamp-2 italic">
                                            {correctContext ? "Sử dụng rất tự nhiên." : item.comment}
                                        </p>
                                    ) : (
                                        <p className="text-[10px] text-muted-foreground/60 italic">Chưa được sử dụng.</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-emerald-500/10">
                <div className="flex items-center justify-between">
                    <h4 className="flex items-center gap-2 text-[11px] font-black text-muted-foreground uppercase tracking-widest">
                        <PenTool size={14} className="text-primary" /> Bản viết lại hoàn thiện (English Refined)
                    </h4>
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 px-3 text-[10px] uppercase font-bold hover:bg-primary/10"
                        onClick={() => {
                            navigator.clipboard.writeText(lastAttempt.aiEvaluation.refinedVersion.text);
                        }}
                    >
                        Sao chép bài mẫu
                    </Button>
                </div>
                
                <div className="group relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/10 to-primary/10 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative p-6 bg-background dark:bg-muted/20 border border-border/40 rounded-2xl shadow-sm">
                        <p className="text-base leading-relaxed whitespace-pre-wrap select-text font-serif">
                            {lastAttempt.aiEvaluation.refinedVersion.text.split(/(\*\*.*?\*\*)/).map((part: string, i: number) => {
                                if (part.startsWith('**') && part.endsWith('**')) {
                                    return <strong key={i} className="text-emerald-600 dark:text-emerald-400 font-bold underline decoration-emerald-500/30 decoration-2 underline-offset-4">{part.slice(2, -2)}</strong>;
                                }
                                return part;
                            })}
                        </p>
                    </div>
                </div>
                
                <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary/20" />
                    <h5 className="text-[10px] font-black text-primary uppercase mb-1 tracking-wider">Ghi chú từ bài mẫu:</h5>
                    <p className="text-xs text-muted-foreground leading-relaxed italic">
                        "{lastAttempt.aiEvaluation.refinedVersion.improvements}"
                    </p>
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <Button 
                    variant="brandPrimary" 
                    size="lg" 
                    className="gap-2 font-black px-10 py-7 text-base shadow-xl shadow-primary/20"
                    onClick={handleComplete}
                    disabled={completeLoading}
                    endIcon={<ChevronRight size={20} />}
                >
                    {completeLoading ? "Đang hoàn tất..." : "Hoàn thành và tiếp tục"} 
                </Button>
            </div>
        </CardContent>
    </Card>
);

const HistorySection: React.FC<any> = ({ history, handleComplete, completeLoading }) => (
    <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
        <div className="space-y-3">
            {[...history].reverse().map((attempt: VocabProductionHistory, index: number) => (
                <Card key={attempt.id || index} className="overflow-hidden border-border/40 hover:border-primary/20 transition-all bg-card dark:bg-muted/5 group">
                    <details className="group/details" open={index === 0}>
                        <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                            <div className="flex items-center gap-5">
                                <div className="flex flex-col items-center justify-center bg-muted dark:bg-background rounded-xl w-12 h-12 border border-border/40 shadow-sm group-hover:bg-primary/5 transition-colors">
                                    <span className="text-[9px] uppercase font-black text-muted-foreground leading-none mb-0.5">Lần</span>
                                    <span className="text-xl font-black leading-none">{attempt.attemptIndex}</span>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-tight shadow-sm",
                                            attempt.aiEvaluation.score >= 80 ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" :
                                            attempt.aiEvaluation.score >= 50 ? "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400" :
                                            "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400"
                                        )}>
                                            <div className={cn(
                                                "w-1.5 h-1.5 rounded-full animate-pulse",
                                                attempt.aiEvaluation.score >= 80 ? "bg-emerald-500" :
                                                attempt.aiEvaluation.score >= 50 ? "bg-amber-500" : "bg-red-500"
                                            )} />
                                            <span>{attempt.aiEvaluation.score} Điểm</span>
                                        </div>
                                        <span className="text-[10px] text-muted-foreground/60 font-medium">
                                            {new Date(attempt.createdAt).toLocaleDateString('vi-VN', { 
                                                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-1 max-w-[300px] italic">
                                        "{attempt.userParagraph.substring(0, 80)}..."
                                    </p>
                                </div>
                            </div>
                            <div className="w-8 h-8 rounded-full border border-border/40 flex items-center justify-center group-hover:bg-primary/5 group-hover:text-primary group-open/details:rotate-90 transition-all duration-300">
                                <ChevronRight size={16} />
                            </div>
                        </summary>
                        <div className="p-0 border-t border-border/40 animate-in fade-in duration-300">
                             <AICard lastAttempt={attempt} handleComplete={handleComplete} completeLoading={completeLoading} />
                        </div>
                    </details>
                </Card>
            ))}
        </div>
    </div>
);
