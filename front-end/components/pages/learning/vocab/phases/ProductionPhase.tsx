"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, VocabProductionHistory } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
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
  MessageSquare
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
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <PhaseNavigationHeader 
        phase={SessionPhase.PRODUCTION}
        sessionId={id}
        onNext={handleComplete}
        nextLoading={completeMutation.isPending}
        nextDisabled={!lastAttempt || lastAttempt.aiEvaluation.score < 50}
        nextLabel="Hoàn thành phiên học"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Writing Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-primary/20 shadow-md dark:border-primary/10">
            <CardHeader className="pb-3 text-white rounded-t-xl bg-gradient-to-r from-primary/90 to-primary/70 dark:from-primary/80 dark:to-primary/60">
              <div className="flex items-center gap-2">
                <PenTool size={20} />
                <CardTitle>Nội dung bài viết</CardTitle>
              </div>
              <CardDescription className="text-primary-foreground/80">
                Sử dụng các từ vựng đã học để viết một đoạn văn ngắn.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-medium">Nội dung bài viết</span>
                <span className={cn(
                  "font-mono",
                  draft.length > 500 ? "text-orange-500" : "text-muted-foreground"
                )}>
                  {draft.split(/\s+/).filter(Boolean).length} từ
                </span>
              </div>
              <Textarea
                placeholder="Write your story here... Use the keywords from the right panel."
                className="min-h-[300px] text-lg resize-none focus-visible:ring-primary/30"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={submitMutation.isPending}
              />
              
              <div className="flex flex-col gap-4 pt-2">
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                        <span>Độ phủ từ vựng</span>
                        <span>{usedWordsCount}/{words.length} từ</span>
                    </div>
                    <Progress value={usagePercentage} className="h-2" />
                </div>
                
                <Button 
                    size="lg" 
                    variant="brandPrimary"
                    className="w-full"
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending || !draft.trim() || draft.split(/\s+/).filter(Boolean).length < 20}
                    endIcon={!submitMutation.isPending && <Sparkles size={18} />}
                >
                    {submitMutation.isPending ? "Đang chấm điểm bài viết..." : "Đánh giá bài viết với AI"}
                </Button>
                {draft.split(/\s+/).filter(Boolean).length < 20 && draft.length > 0 && (
                    <p className="text-xs text-center text-warning italic">
                        * Bài viết cần tối thiểu 20 từ để AI có thể đánh giá tốt nhất.
                    </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Feedback (If exists) */}
          {lastAttempt && (
            <Card variant="success" className="animate-in zoom-in-95 duration-300 dark:bg-success/5 dark:border-success/20">
                <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="flex items-center gap-2">
                        <Badge variant="success">
                             Lần thử {lastAttempt.attemptIndex}
                        </Badge>
                        <CardTitle className="text-lg">Kết quả đánh giá AI</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Điểm số:</span>
                        <div className="bg-primary text-white font-bold px-3 py-1 rounded-full text-lg">
                            {lastAttempt.aiEvaluation.score}/100
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                                <CheckCircle2 size={16} /> Ngữ pháp & Cấu trúc
                            </h4>
                            <div className="bg-white/50 border rounded-lg p-3 text-sm space-y-1.5 dark:bg-white/5 dark:border-white/10">
                                {lastAttempt?.aiEvaluation.grammarCheck.map((item: string, i: number) => (
                                    <p key={i} className="flex gap-2">
                                        <span className="text-muted-foreground">•</span> {item}
                                    </p>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                                <MessageSquare size={16} /> Logic & Mạch lạc
                            </h4>
                            <div className="bg-white/50 border rounded-lg p-3 text-sm italic dark:bg-white/5 dark:border-white/10">
                                "{lastAttempt?.aiEvaluation.logicConsistency}"
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                         <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                            <Trophy size={16} /> Cách sử dụng từ vựng (Vocabulary)
                        </h4>
                        <div className="bg-white/50 border rounded-lg p-3 text-sm grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 dark:bg-white/5 dark:border-white/10">
                             {lastAttempt?.aiEvaluation.vocabularyIntegration.map((item: string, i: number) => (
                                <p key={i} className="flex gap-2">
                                    <span className="text-muted-foreground">•</span> {item}
                                </p>
                             ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t flex justify-end">
                        <Button 
                            variant="success" 
                            size="lg" 
                            className="gap-2"
                            onClick={handleComplete}
                            disabled={completeMutation.isPending}
                            endIcon={<ChevronRight size={18} />}
                        >
                            {completeMutation.isPending ? "Đang hoàn tất..." : "Hoàn thành phiên học"} 
                        </Button>
                    </div>
                </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Reference Panel */}
        <div className="space-y-6">
          <Card className="sticky top-20 shadow-sm border-primary/10">
            <CardHeader className="py-4">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Danh sách từ khóa</span>
                <Badge variant="secondary">{words.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <ScrollArea className="h-[400px] px-4 pb-4">
                  <div className="space-y-3">
                    {words.map((word, i) => {
                         const isUsed = draft.toLowerCase().includes(word.word.toLowerCase());
                         return (
                            <div 
                                key={i} 
                                className={cn(
                                    "p-3 rounded-lg border transition-all duration-300",
                                    isUsed 
                                        ? "bg-primary/5 border-primary/30 shadow-sm translate-x-1 dark:bg-primary/10 dark:border-primary/40" 
                                        : "bg-muted/30 border-transparent text-muted-foreground dark:bg-muted/10"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className={cn(
                                        "font-bold",
                                        isUsed ? "text-primary" : ""
                                    )}>
                                        {word.word}
                                    </span>
                                    {isUsed && <CheckCircle2 size={14} className="text-primary animate-in fade-in" />}
                                </div>
                                <p className="text-xs line-clamp-1">{word.definition.vi}</p>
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
