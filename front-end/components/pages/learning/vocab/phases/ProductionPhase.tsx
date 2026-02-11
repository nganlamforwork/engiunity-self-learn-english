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

import { useRouter } from 'next/navigation';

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

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Writing Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="pb-3 text-white rounded-t-xl bg-gradient-to-r from-primary/90 to-primary/70">
              <div className="flex items-center gap-2">
                <PenTool size={20} />
                <CardTitle>Sản xuất (Active Production)</CardTitle>
              </div>
              <CardDescription className="text-primary-foreground/80">
                Hãy viết một đoạn văn sử dụng các từ vựng đã học. Càng nhiều từ càng tốt!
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
                className="min-h-[300px] text-lg leading-relaxed resize-none focus-visible:ring-primary/30"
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
                    className="w-full gap-2 shadow-lg"
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending || !draft.trim() || draft.split(/\s+/).filter(Boolean).length < 20}
                >
                    {submitMutation.isPending ? (
                        <>Đang chấm điểm bài viết...</>
                    ) : (
                        <>Đánh giá bài viết với AI <Sparkles size={18} /></>
                    )}
                </Button>
                {draft.split(/\s+/).filter(Boolean).length < 20 && draft.length > 0 && (
                    <p className="text-[10px] text-center text-orange-500 italic">
                        * Bài viết cần tối thiểu 20 từ để AI có thể đánh giá tốt nhất.
                    </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Feedback (If exists) */}
          {lastAttempt && (
            <Card className="border-green-200 bg-green-50/20 shadow-sm animate-in zoom-in-95 duration-300">
                <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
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
                            <div className="bg-white/50 border rounded-lg p-3 text-sm space-y-1.5">
                                {lastAttempt.aiEvaluation.grammarCheck.map((item, i) => (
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
                            <div className="bg-white/50 border rounded-lg p-3 text-sm italic">
                                "{lastAttempt.aiEvaluation.logicConsistency}"
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                         <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                            <Trophy size={16} /> Cách sử dụng từ vựng (Vocabulary)
                        </h4>
                        <div className="bg-white/50 border rounded-lg p-3 text-sm grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                             {lastAttempt.aiEvaluation.vocabularyIntegration.map((item, i) => (
                                <p key={i} className="flex gap-2">
                                    <span className="text-muted-foreground">•</span> {item}
                                </p>
                             ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t flex justify-end">
                        <Button 
                            variant="default" 
                            size="lg" 
                            className="bg-green-600 hover:bg-green-700 gap-2"
                            onClick={handleComplete}
                            disabled={completeMutation.isPending}
                        >
                            {completeMutation.isPending ? "Đang hoàn tất..." : "Hoàn thành phiên học"} 
                            <ChevronRight size={18} />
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
              <CardTitle className="text-md flex items-center justify-between">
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
                                        ? "bg-primary/5 border-primary/30 shadow-sm translate-x-1" 
                                        : "bg-muted/30 border-transparent text-muted-foreground"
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
                className="w-full gap-2 border-primary/10"
                onClick={() => setShowHistory(!showHistory)}
             >
                <History size={16} /> Lịch sử thử thách ({productionHistory.length})
             </Button>
          )}
        </div>
      </div>
    </div>
  );
};
