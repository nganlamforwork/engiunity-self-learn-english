"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, ContextualNarrative } from '@/types/vocab';
import { cn } from '@/lib/utils';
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
  Brain,
  LayoutTemplate,
  Columns2,
  Rows2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { format } from 'date-fns';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { vi } from 'date-fns/locale';
import { Clock, ChevronDown, Check } from 'lucide-react';
import { SessionPhase, SESSION_PHASE_METADATA } from '@/types/vocab';
import { PhaseNavigationHeader } from './PhaseNavigationHeader';

interface ContextualizationPhaseProps {
  session: VocabSessionResponse;
}

export const ContextualizationPhase: React.FC<ContextualizationPhaseProps> = ({ session }) => {
  const { id, content, journey } = session;
  const narratives = content.narratives || [];
  
  const [selectedVersionIndex, setSelectedVersionIndex] = useState(narratives.length > 0 ? narratives.length - 1 : 0);
  
  // Sync selected index when narratives change (e.g., after regeneration)
  React.useEffect(() => {
    if (narratives.length > 0) {
      setSelectedVersionIndex(narratives.length - 1);
    }
  }, [narratives.length]);

  const activeNarrative = narratives.length > 0 ? narratives[selectedVersionIndex] : null;

  const { mutate: startContextualization, isPending: isStarting } = useStartContextualization();
  const regenerateNarrativeMutation = useRegenerateNarrative();
  const transitionToProductionMutation = useTransitionToProduction();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [showRegenerateAlert, setShowRegenerateAlert] = useState(false);
  const [viewMode, setViewMode] = useState<'tabs' | 'split' | 'stacked'>('tabs');
  const [activeTab, setActiveTab] = useState<'english' | 'mixed'>('english');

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
      <div className="max-w-2xl mx-auto text-center">
        <div className="space-y-6">
            <div className="mx-auto w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary border border-primary/10 dark:bg-primary/10 dark:border-primary/20">
                <Brain size={40} />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-primary ">
                {SESSION_PHASE_METADATA[SessionPhase.CONTEXTUALIZATION].title} ({SESSION_PHASE_METADATA[SessionPhase.CONTEXTUALIZATION].label})
              </h2>
              <p className="text-muted-foreground text-md max-w-md mx-auto leading-relaxed">
                {SESSION_PHASE_METADATA[SessionPhase.CONTEXTUALIZATION].description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                {[
                    { title: "Đọc & Hiểu", desc: "Tiếp cận từ vựng logic" },
                    { title: "Song ngữ", desc: "Mixed-English độc đáo" },
                    { title: "Luyện nghe", desc: "Giọng đọc AI chuẩn xác" }
                ].map((item, i) => (
                    <div key={i} className="space-y-1 border rounded-xl p-3 bg-muted/30">
                        <div className="text-primary font-bold">{item.title}</div>
                        <p className="text-muted-foreground leading-snug text-xs">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="text-center">
                <Button 
                    size="lg" 
                    onClick={() => regenerateNarrativeMutation.mutate(id)} 
                    isLoading={regenerateNarrativeMutation.isPending}
                    startIcon={!regenerateNarrativeMutation.isPending && <Sparkles size={20} />}
                >
                  {regenerateNarrativeMutation.isPending ? "Đang chuẩn bị..." : "Bắt đầu bài học"}
                </Button>
                <p className="text-sm text-muted-foreground mt-4 italic">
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

      <div className="w-full space-y-4">
        {/* Toolbar: Layout & Actions */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Tabs 
              value={viewMode} 
              onValueChange={(v) => setViewMode(v as 'tabs' | 'split' | 'stacked')}
            >
              <TabsList className="bg-muted/50 p-1 rounded-xl h-auto border">
                <TabsTrigger 
                  value="tabs" 
                  className="gap-2 px-3 rounded-lg font-bold data-[state=active]:shadow-sm data-[state=active]:bg-background py-1.5"
                >
                  <LayoutTemplate size={14} />
                  <span className="hidden sm:inline">Chế độ Thẻ</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="split" 
                  className="gap-2 px-3 rounded-lg font-bold data-[state=active]:shadow-sm data-[state=active]:bg-background py-1.5"
                >
                  <Columns2 size={14} />
                  <span className="hidden sm:inline">Song hành</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="stacked" 
                  className="gap-2 px-3 rounded-lg font-bold data-[state=active]:shadow-sm data-[state=active]:bg-background py-1.5"
                >
                  <Rows2 size={14} />
                  <span className="hidden sm:inline">Trải dài</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Version Switcher Enhancement */}
            {narratives.length > 1 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 px-3 rounded-full bg-muted hover:bg-muted/60 flex items-center gap-2 group transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-muted-foreground whitespace-nowrap">Phiên bản: {selectedVersionIndex + 1}</span>
                      <Separator orientation="vertical" className="h-3 bg-border" />
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Clock size={12} className="text-muted-foreground/40" />
                        {activeNarrative && formatDistanceToNow(activeNarrative.createdAt, { addSuffix: true, locale: vi })}
                      </span>
                    </div>
                    <ChevronDown size={14} className="text-muted-foreground group-data-[state=open]:rotate-180 transition-transform" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[280px] p-2">
                  <DropdownMenuLabel className="text-sm font-bold text-muted-foreground p-2">
                    Lịch sử tạo
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="mb-2" />
                  <div className="space-y-1">
                    {narratives.map((nar, idx) => {
                      const isActive = selectedVersionIndex === idx;
                      return (
                        <DropdownMenuItem
                          key={nar.versionId || idx}
                          onClick={() => setSelectedVersionIndex(idx)}
                          className={cn(
                            "flex flex-col items-start gap-1 p-3 cursor-pointer rounded-lg transition-colors border border-transparent",
                            isActive 
                              ? "bg-primary/5 border-primary/20 text-primary" 
                              : "hover:bg-muted focus:bg-muted"
                          )}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className={cn(
                              "text-sm font-bold",
                              isActive ? "text-primary" : "text-foreground"
                            )}>
                              Phiên bản {idx + 1}
                            </span>
                            {isActive && <Check size={16} className="text-primary" />}
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                              <Clock size={10} />
                              {formatDistanceToNow(nar.createdAt, { addSuffix: true, locale: vi })}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(nar.createdAt, 'HH:mm, dd/MM/yyyy')}
                            </span>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Button
              variant={isPlaying ? "active" : "outline"}
              size="sm"
              className="flex-1 md:flex-none"
              onClick={() => handlePlayAudio(activeNarrative.textEn)}
              startIcon={!isPlaying && <Volume2 size={16} />}
            >
              {isPlaying ? "Dừng đọc" : "Nghe tiếng Anh"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 md:flex-none gap-2"
              onClick={() => setShowRegenerateAlert(true)}
              isLoading={regenerateNarrativeMutation.isPending}
              disabled={narratives.length >= 5}
            >
              {!regenerateNarrativeMutation.isPending && <Sparkles size={16} />}
              <span>Tạo mới</span>
              <span className={cn(
                "text-xs px-1.5 py-0.5 rounded-md font-bold transition-colors",
                narratives.length >= 5 
                  ? "bg-destructive text-destructive-foreground" 
                  : "bg-muted-foreground/10 text-muted-foreground"
              )}>
                {narratives.length}/5
              </span>
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div>
          {viewMode === 'tabs' ? (
            <div className="animate-in fade-in slide-in-from-top-2 duration-500">
              <Tabs 
                value={activeTab} 
                onValueChange={(v) => setActiveTab(v as 'english' | 'mixed')} 
                className="w-full space-y-6"
              >
                <div className="flex justify-center">
                  <TabsList className="rounded-full h-auto p-1 border">
                    <TabsTrigger 
                      value="english" 
                      className="rounded-full px-6 py-2 h-auto gap-2"
                    >
                      <Languages size={14} />
                      English
                    </TabsTrigger>
                    <TabsTrigger 
                      value="mixed" 
                      className="rounded-full px-6 py-2 h-auto gap-2"
                    >
                      <Sparkles size={14} />
                      Song ngữ
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="transition-all duration-300">
                  <TabsContent value="english">
                    <div className="animate-in fade-in zoom-in-95 duration-300">
                      <InteractiveNarrative text={activeNarrative.textEn} words={content.words} />
                    </div>
                  </TabsContent>
                  <TabsContent value="mixed">
                    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-4">
                      <Alert variant="info">
                        <AlertTitle>
                          Bản dịch giữ nguyên từ khóa tiếng Anh giúp não bộ nạp từ vựng nhanh gấp 3 lần qua ngữ cảnh thực tế.
                        </AlertTitle>
                      </Alert>
                      <InteractiveNarrative text={activeNarrative.textMixedVi} words={content.words} />
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          ) : (
            <div className={cn(
              "grid gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700",
              viewMode === 'split' ? "grid-cols-1 xl:grid-cols-2 items-stretch" : "grid-cols-1"
            )}>
              {/* English Section */}
              <div className="space-y-4 flex flex-col">
                <div className="flex items-center justify-center gap-2 text-sm font-bold text-primary">
                  <Languages size={16} />
                  <span>English Only</span>
                </div>
                <div className="rounded-2xl border p-6 flex-1 bg-card/50">
                  <InteractiveNarrative text={activeNarrative.textEn} words={content.words} />
                </div>
              </div>

              {/* Mixed Section */}
              <div className="space-y-4 flex flex-col">
                <div className="flex items-center justify-center gap-2 text-sm font-bold text-primary">
                  <Sparkles size={16} />
                  <span>Song ngữ (Mixed)</span>
                </div>
                <div className="rounded-2xl border p-6 flex-1 bg-card/50">
                  <InteractiveNarrative text={activeNarrative.textMixedVi} words={content.words} />
                </div>
              </div>
            </div>
          )}
        </div>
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
