"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, ContextualNarrative } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InteractiveNarrative } from '@/components/ui/interactive-narrative';
import { 
  Play, 
  RotateCw, 
  ArrowRight,
  ArrowLeft,
  FileText, 
  Languages, 
  Volume2,
  Sparkles, 
  Brain
} from 'lucide-react';
import { 
  useSessionDetail, 
  useStartContextualization, 
  useRegenerateNarrative, 
  useTransitionToProduction 
} from '@/hooks/features/use-vocab-sessions';
import { LoadingBlock } from '@/components/ui/loading-block';
import { useRouter } from 'next/navigation';
import { Home } from 'lucide-react';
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
import { PhaseNavigationHeader } from './PhaseNavigationHeader';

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

  const router = useRouter();

  const handleTransition = () => {
    transitionToProductionMutation.mutate(id, {
      onSuccess: () => {
        router.push(`/learning/vocabulary/cam-method/sessions/${id}/production`);
      }
    });
  };

  const handlePlayAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        return;
      }

      // Clean up punctuation and markers (**, *, _) for better speech
      const cleanedText = text.replace(/\*\*|[*_]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanedText);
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
      <div className="space-y-12 max-w-2xl mx-auto py-16 text-center">
        <div className="space-y-6">
            <div className="mx-auto w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary/60 border border-primary/10 dark:bg-primary/10 dark:border-primary/20">
                <Brain size={40} />
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl font-black tracking-tight text-foreground/90 dark:text-foreground">
                ĐẮM MÌNH VÀO NGỮ CẢNH
              </h2>
              <p className="text-muted-foreground text-md max-w-md mx-auto leading-relaxed">
                Hệ thống đã sẵn sàng. AI sẽ dệt nên một câu chuyện thú vị từ vựng của bạn, giúp bạn hiểu sâu cách dùng từ trong thực tế.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center pt-4">
                {[
                    { title: "Đọc & Hiểu", desc: "Tiếp cận từ vựng logic" },
                    { title: "Song ngữ", desc: "Mixed-English độc đáo" },
                    { title: "Luyện nghe", desc: "Giọng đọc AI chuẩn xác" }
                ].map((item, i) => (
                    <div key={i} className="space-y-1 border p-2 rounded-lg">
                        <div className="text-primary dark:text-primary-foreground font-bold uppercase ">{item.title}</div>
                        <p className="text-muted-foreground dark:text-muted-foreground leading-snug">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="pt-8 text-center">
                <Button 
                    size="lg" 
                    variant="brandPrimary"
                    onClick={() => regenerateNarrativeMutation.mutate(id)} 
                    isLoading={regenerateNarrativeMutation.isPending}
                    startIcon={!regenerateNarrativeMutation.isPending && <Sparkles size={20} />}
                >
                  {regenerateNarrativeMutation.isPending ? "Đang chuẩn bị..." : "Bắt đầu bài học"}
                </Button>
                <p className="text-sm text-muted-foreground dark:text-muted-foreground/60 mt-4 italic opacity-60">
                    * AI cần khoảng 15 giây để hoàn tất nội dung.
                </p>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-8 mx-auto pb-10">
      {/* Loading Overlays */}
      {isStarting && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang khởi tạo cốt truyện..."
            description="AI đang dệt nên một câu chuyện thú vị từ danh sách từ vựng của bạn. Quá trình này thường mất khoảng 15 giây."
        />
      )}

      {regenerateNarrativeMutation.isPending && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang làm mới nội dung..."
            description="AI đang thay đổi góc nhìn và bối cảnh để tạo ra một câu chuyện mới mẻ hơn cho bạn."
        />
      )}

      {transitionToProductionMutation.isPending && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang chuẩn bị giai đoạn Thực hành..."
            description="Hệ thống đang chuẩn bị môi trường để bạn có thể tự mình sáng tạo nội dung từ vựng."
        />
      )}

      <PhaseNavigationHeader 
        phase={SessionPhase.CONTEXTUALIZATION}
        sessionId={id}
        onNext={handleTransition}
        nextLoading={transitionToProductionMutation.isPending}
      />

            <Tabs defaultValue="english" className="w-full" >
                <div className="flex items-center justify-between mb-6">
                    <TabsList className="bg-muted/50 p-1" size="sm">
                        <TabsTrigger value="english" className="gap-2">
                            <Languages size={12} /> English Only
                        </TabsTrigger>
                        <TabsTrigger value="mixed" className="gap-2">
                            <Sparkles size={12} /> Song ngữ (Mixed)
                        </TabsTrigger>
                    </TabsList>

                  <div className="flex gap-2">

                    <Button 
                        variant={isPlaying ? "active" : "outline"}
                        size="sm"
                        onClick={() => handlePlayAudio(activeNarrative.textEn)}
                        startIcon={!isPlaying && <Volume2 size={16} />}
                    >
                        {isPlaying ? "Dừng đọc" : "Nghe đoạn văn"}
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => setShowRegenerateAlert(true)}
                      isLoading={regenerateNarrativeMutation.isPending}
                      startIcon={!regenerateNarrativeMutation.isPending && <Sparkles size={16} />}
                    >
                      Tạo câu chuyện khác
                    </Button>
                  </div>
                </div>

                <div className="relative">
                    <TabsContent value="english" className="mt-0 animate-in fade-in duration-300">
                        <InteractiveNarrative text={activeNarrative.textEn} words={content.words} />
                    </TabsContent>
                    
                    <TabsContent value="mixed" className="mt-0 animate-in fade-in duration-300">
                        <Alert variant="info" className="mt-4">
                            <AlertTitle>
                                Bản dịch giữ nguyên từ khóa tiếng Anh để tối ưu việc ghi nhớ. Các từ vựng mục tiêu được đánh dấu riêng biệt.
                            </AlertTitle>
                        </Alert>
                        <InteractiveNarrative text={activeNarrative.textMixedVi} words={content.words} className="mt-6" />
                    </TabsContent>
                </div>
            </Tabs>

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
            <AlertDialogAction 
                onClick={() => {
                    regenerateNarrativeMutation.mutate(id);
                    setShowRegenerateAlert(false);
                }}
            >
                Đồng ý tạo mới
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
