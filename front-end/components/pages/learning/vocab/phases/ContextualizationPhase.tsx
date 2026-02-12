"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, ContextualNarrative } from '@/types/vocab';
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
  useSessionDetail, 
  useStartContextualization, 
  useRegenerateNarrative, 
  useTransitionToProduction 
} from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Stepper } from '@/components/ui/stepper';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';

interface ContextualizationPhaseProps {
  session: VocabSessionResponse;
}

export const ContextualizationPhase: React.FC<ContextualizationPhaseProps> = ({ session }) => {
  const { id, content, journey } = session;
  const narratives = content.narratives || [];
  const activeNarrative = narratives.length > 0 ? narratives[narratives.length - 1] : null;

  const { mutate: startContextualization, isPending: isStarting } = useStartContextualization();
  const regenerateNarrativeMutation = useRegenerateNarrative();
  const transitionToProductionMutation = useTransitionToProduction();
  
  const [isPlaying, setIsPlaying] = useState(false);

  const [showRegenerateAlert, setShowRegenerateAlert] = useState(false);

  const handleRegenerate = () => {
    regenerateNarrativeMutation.mutate(id);
    setShowRegenerateAlert(false);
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

  const currentPhaseIndex = Object.values(SessionPhase).indexOf(journey.currentPhase);

  if (!activeNarrative) {
    return (
      <div className="space-y-6">
        <Card className="max-w-3xl mx-auto text-center py-12">
          <CardContent className="space-y-6">
            <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-primary">
              <Sparkles size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Hãy bắt đầu đắm mình</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                AI sẽ tạo ra một câu chuyện thú vị sử dụng toàn bộ từ vựng bạn vừa học. 
                Hãy đọc và hiểu từ vựng trong ngữ cảnh thực tế.
              </p>
            </div>
            <Button 
                size="lg" 
                onClick={() => startContextualization(id)} 
                disabled={isStarting}
                startIcon={!isStarting && <Play size={18} fill="currentColor" />}
            >
              {isStarting ? "Đang tạo nội dung..." : "Bắt đầu ngay"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <Card className="border-primary/20 bg-gradient-to-br from-background via-background to-primary/5 dark:to-primary/10">
        <CardHeader>
           <div className="flex items-center gap-3 mb-2">
                <div className="bg-primary/10 p-2 rounded-lg text-primary dark:bg-primary/20">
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
                            className={cn(isPlaying && "bg-primary/10 text-primary border-primary dark:bg-primary/20")}
                            startIcon={<Volume2 size={16} className={cn(isPlaying && "animate-pulse")} />}
                         >
                            {isPlaying ? "Dừng đọc" : "Nghe đoạn văn"}
                         </Button>
                    </div>
                </div>

                <div className="bg-card border rounded-xl p-6 shadow-sm min-h-[200px] relative">
                     {regenerateNarrativeMutation.isPending && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl dark:bg-background/90">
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
            onClick={() => setShowRegenerateAlert(true)}
            disabled={regenerateNarrativeMutation.isPending}
            className="text-muted-foreground hover:text-primary dark:hover:text-primary"
            startIcon={<RotateCw size={16} />}
          >
            Tạo câu chuyện khác
          </Button>

          <Button 
            size="lg" 
            variant="brandPrimary"
            className="min-w-[200px]"
            onClick={handleTransition}
            disabled={transitionToProductionMutation.isPending}
            endIcon={!transitionToProductionMutation.isPending && <ArrowRight size={18} />}
          >
            {transitionToProductionMutation.isPending ? "Đang chuẩn bị..." : "Tiếp tục (Giai đoạn 3)"}
          </Button>
      </div>

      <AlertDialog open={showRegenerateAlert} onOpenChange={setShowRegenerateAlert}>
        <AlertDialogContent variant="info">
          <AlertDialogHeader>
            <AlertDialogTitle>Tạo câu chuyện mới?</AlertDialogTitle>
            <AlertDialogDescription>
                AI sẽ viết lại một câu chuyện mới sử dụng danh sách từ vựng hiện tại. Bạn có muốn tiếp tục?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={handleRegenerate}>Đồng ý tạo mới</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
