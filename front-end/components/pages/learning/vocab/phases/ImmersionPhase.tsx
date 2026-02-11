"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, ImmersionNarrative } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  RotateCw, 
  ArrowRight, 
  FileText, 
  Languages, 
  Volume2,
  Sparkles 
} from 'lucide-react';
import { 
  useStartImmersion, 
  useRegenerateNarrative,
  useTransitionToProduction
} from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface ImmersionPhaseProps {
  session: VocabSessionResponse;
}

export const ImmersionPhase: React.FC<ImmersionPhaseProps> = ({ session }) => {
  const { id, content, journey } = session;
  const narratives = content.narratives || [];
  const activeNarrative = narratives.length > 0 ? narratives[narratives.length - 1] : null;

  const startImmersionMutation = useStartImmersion();
  const regenerateNarrativeMutation = useRegenerateNarrative();
  const transitionToProductionMutation = useTransitionToProduction();
  
  const [isPlaying, setIsPlaying] = useState(false);

  const handleStartImmersion = () => {
    startImmersionMutation.mutate(id);
  };

  const handleRegenerate = () => {
    if (confirm("Bạn có muốn tạo một câu chuyện mới không?")) {
        regenerateNarrativeMutation.mutate(id);
    }
  };

  const handleTransition = () => {
    transitionToProductionMutation.mutate(id);
  };

  const handlePlayAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!activeNarrative) {
    return (
      <Card className="max-w-3xl mx-auto text-center py-12">
        <CardContent className="space-y-6">
          <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-primary">
            <Sparkles size={40} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Giai đoạn 2: Đắm mình (Immersion)</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              AI sẽ tạo ra một câu chuyện thú vị sử dụng toàn bộ từ vựng bạn vừa học. 
              Hãy đọc và hiểu từ vựng trong ngữ cảnh thực tế.
            </p>
          </div>
          <Button 
            size="lg" 
            onClick={handleStartImmersion} 
            disabled={startImmersionMutation.isPending}
            className="gap-2"
          >
            {startImmersionMutation.isPending ? (
                <>Đang tạo nội dung...</>
            ) : (
                <>
                    <Play size={18} fill="currentColor" /> Bắt đầu ngay
                </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <Card className="border-primary/20 bg-gradient-to-br from-background via-background to-primary/5">
        <CardHeader>
           <div className="flex items-center gap-3 mb-2">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                    <FileText size={24} />
                </div>
                <div>
                    <CardTitle className="text-xl">Ngữ cảnh & Cốt truyện</CardTitle>
                    <CardDescription>Đọc hiểu từ vựng trong ngữ cảnh câu chuyện.</CardDescription>
                </div>
           </div>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="english" className="w-full">
                <div className="flex items-center justify-between mb-4">
                    <TabsList>
                        <TabsTrigger value="english" className="gap-2">
                            <Languages size={14} /> English Only
                        </TabsTrigger>
                        <TabsTrigger value="mixed" className="gap-2">
                            <Sparkles size={14} /> Song ngữ (Mixed)
                        </TabsTrigger>
                    </TabsList>
                    
                    <div className="flex items-center gap-2">
                         <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handlePlayAudio(activeNarrative.textEn)}
                            className={cn(isPlaying && "bg-primary/10 text-primary border-primary")}
                         >
                            <Volume2 size={16} className={cn("mr-2", isPlaying && "animate-pulse")} />
                            {isPlaying ? "Dừng đọc" : "Nghe đoạn văn"}
                         </Button>
                    </div>
                </div>

                <div className="bg-card border rounded-xl p-6 shadow-sm min-h-[200px] text-lg leading-relaxed relative">
                     {regenerateNarrativeMutation.isPending && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
                            <div className="flex flex-col items-center gap-2">
                                <RotateCw className="animate-spin text-primary" size={32} />
                                <span className="text-sm font-medium text-muted-foreground">Đang viết lại câu chuyện...</span>
                            </div>
                        </div>
                     )}

                    <TabsContent value="english" className="mt-0 animate-in fade-in duration-300">
                        <p className="whitespace-pre-wrap font-serif text-foreground/90">
                            {activeNarrative.textEn}
                        </p>
                    </TabsContent>
                    
                    <TabsContent value="mixed" className="mt-0 animate-in fade-in duration-300">
                        <p className="whitespace-pre-wrap font-serif text-foreground/90">
                            {activeNarrative.textMixedVi}
                        </p>
                        <p className="text-xs text-muted-foreground mt-4 italic border-t pt-2">
                            * Bản dịch giữ nguyên các từ khóa tiếng Anh để giúp bạn học cách dùng từ trong ngữ cảnh tiếng Việt.
                        </p>
                    </TabsContent>
                </div>
            </Tabs>
        </CardContent>
      </Card>

      {/* Actions Footer */}
      <div className="flex justify-center gap-4">
          <Button 
            variant="ghost" 
            onClick={handleRegenerate}
            disabled={regenerateNarrativeMutation.isPending}
            className="text-muted-foreground hover:text-primary"
          >
            <RotateCw size={16} className="mr-2" />
            Tạo câu chuyện khác
          </Button>

          <Button 
            size="lg" 
            className="min-w-[200px] gap-2 shadow-lg shadow-primary/20"
            onClick={handleTransition}
            disabled={transitionToProductionMutation.isPending}
          >
            {transitionToProductionMutation.isPending ? (
                <>Đang chuẩn bị...</>
            ) : (
                <>Tiếp tục (Giai đoạn 3) <ArrowRight size={18} /></>
            )}
          </Button>
      </div>
    </div>
  );
};
