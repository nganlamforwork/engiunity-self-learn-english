"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, VocabProductionHistory } from '@/types/vocab';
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
  useCompleteSession 
} from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Stepper } from '@/components/ui/stepper';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';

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
  const [showHistory, setShowHistory] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const submitMutation = useSubmitWriting();
  const completeMutation = useCompleteSession();

  const lastAttempt = productionHistory.length > 0 
    ? productionHistory[productionHistory.length - 1] 
    : null;

  const handleSubmit = () => {
    if (!draft.trim()) return;
    submitMutation.mutate({ id, draft });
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

      <div className="flex flex-col lg:flex-row items-stretch transition-all duration-500 ease-in-out">
        
        {/* Left Column: Writing Area */}
        <div className={cn(
            "space-y-6 transition-all duration-500 flex-1 w-full",
        )}>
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

          {/* AI Feedback (If exists) */}
          {lastAttempt && (
            <Card variant="success" className="animate-in fade-in zoom-in-95 duration-300">
                <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                        <Badge variant="success" className="px-3 py-1">
                             Lần thử {lastAttempt.attemptIndex}
                        </Badge>
                        <CardTitle className="text-base text-success-foreground">Kết quả đánh giá AI</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">Điểm số:</span>
                        <div className="bg-success text-success-foreground font-black px-3 py-1 rounded-lg text-lg">
                            {lastAttempt.aiEvaluation.score}/100
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-sm font-bold text-success-foreground/80">
                                <CheckCircle2 size={16} /> Ngữ pháp & Cấu trúc
                            </h4>
                            <div className="bg-background/40 border border-success/20 rounded-xl p-3 text-sm space-y-1.5">
                                {lastAttempt?.aiEvaluation.grammarCheck.map((item: string, i: number) => (
                                    <p key={i} className="flex gap-2">
                                        <span className="text-success/60">•</span> {item}
                                    </p>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-sm font-bold text-success-foreground/80">
                                <MessageSquare size={16} /> Logic & Mạch lạc
                            </h4>
                            <div className="bg-background/40 border border-success/20 rounded-xl p-3 text-sm italic text-muted-foreground">
                                "{lastAttempt?.aiEvaluation.logicConsistency}"
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                         <h4 className="flex items-center gap-2 text-sm font-bold text-success-foreground/80">
                            <Trophy size={16} /> Cách sử dụng từ vựng
                        </h4>
                        <div className="bg-background/40 border border-success/20 rounded-xl p-3 text-sm grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                             {lastAttempt?.aiEvaluation.vocabularyIntegration.map((item: string, i: number) => (
                                <p key={i} className="flex gap-2">
                                    <span className="text-success/60">•</span> {item}
                                </p>
                             ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-success/20 flex justify-end">
                        <Button 
                            variant="success" 
                            size="lg" 
                            className="gap-2 font-bold"
                            onClick={handleComplete}
                            disabled={completeMutation.isPending}
                            endIcon={<ChevronRight />}
                        >
                            {completeMutation.isPending ? "Đang hoàn tất..." : "Hoàn thành phiên học"} 
                        </Button>
                    </div>
                </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Reference Panel */}
        <div className={cn(
            "space-y-6 flex flex-col h-full transition-all duration-500 ease-in-out shrink-0",
            isSidebarOpen ? "w-full lg:w-[350px] xl:w-[400px] opacity-100 translate-x-0 ml-0 lg:ml-6" : "w-0 opacity-0 overflow-hidden ml-0"
        )}>
          <Card className="sticky top-20">
            <CardHeader className="py-4">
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
                    <Badge variant="secondary">{words.length} từ</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <ScrollArea className="h-[500px] px-4 pb-4">
                  <div className="space-y-3">
                    {words.map((word, i) => {
                         const isUsed = draft.toLowerCase().includes(word.word.toLowerCase());
                         return (
                            <div 
                                key={i} 
                                className={cn(
                                    "p-3 rounded-lg border transition-all duration-300",
                                    isUsed 
                                        ? "bg-success/5 border-success shadow-sm dark:bg-success/10 dark:border-success/40" 
                                        : "bg-muted/30 border-transparent text-muted-foreground dark:bg-muted/10"
                                )}
                            >
                                <div className="flex items-start justify-between mb-1 gap-2">
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "font-bold text-sm",
                                                isUsed ? "text-success" : ""
                                            )}>
                                                {word.word}
                                            </span>
                                            {word.pos && (
                                                <WordPOSTag pos={word.pos} variant="solid" className="py-0.5 text-[10px] h-fit" />
                                            )}

                                        <TTSButton text={word.word} size={14} className="opacity-50 hover:opacity-100" />
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-1">{word.definition.vi}</p>
                                    </div>
                                        {isUsed && <CheckCircle2 size={16} className="text-success animate-in fade-in" />}
                                </div>
                            </div>
                         );
                    })}
                  </div>
               </ScrollArea>
            </CardContent>
          </Card>

          {/* History Toggle */}
          {productionHistory.length > 1 && (
             <Button 
                variant="outline" 
                className="w-full border-primary/10"
                onClick={() => setShowHistory(!showHistory)}
                startIcon={<History size={16} />}
             >
                Lịch sử thử thách ({productionHistory.length})
             </Button>
          )}
        </div>
      </div>
    </div>
  );
};
