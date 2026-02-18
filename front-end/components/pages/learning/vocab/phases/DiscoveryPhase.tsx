"use client";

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
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { TTSButton } from '@/components/ui/tts-button';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
import {
    useRegenerateVocabulary,
    useStartContextualization,
    useSyncToWordbook,
    useUpdateVocabulary
} from '@/hooks/features/use-vocab-sessions';
import { cn, toSentenceCase } from '@/lib/utils';
import { SessionPhase, VocabSessionResponse, WordEntry } from '@/types/vocab';
import { format } from 'date-fns';
import {
    AlertTriangle,
    CheckCircle,
    Edit3,
    History,
    Home,
    LayoutGrid,
    List as ListIcon,
    Lock,
    RefreshCw,
    Save,
    Sparkles,
    XCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { EditWordDialog } from './EditWordDialog';
import { PhaseNavigationHeader } from './PhaseNavigationHeader';
interface DiscoveryPhaseProps {
  session: VocabSessionResponse;
}

export const DiscoveryPhase: React.FC<DiscoveryPhaseProps> = ({ session }) => {
  const { id, content, journey } = session;
  const { words, isWordsLocked } = content;
  const editCount = journey.discoveryEditCount || 0;
  const maxEdits = 3;
  const remainingEdits = Math.max(0, maxEdits - editCount);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [localWords, setLocalWords] = useState<WordEntry[]>(words);
  const [dirtyIndexes, setDirtyIndexes] = useState<Set<number>>(new Set());

  // Sync with server data
  React.useEffect(() => {
    setLocalWords(words);
    setDirtyIndexes(new Set());
  }, [words]);

  const regenerateMutation = useRegenerateVocabulary();
  const updateMutation = useUpdateVocabulary();
  const transitionMutation = useStartContextualization();
  const syncMutation = useSyncToWordbook();

  const [showRegenerateAlert, setShowRegenerateAlert] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);

  const handleRegenerate = () => {
    regenerateMutation.mutate(id);
    setShowRegenerateAlert(false);
  };

  const handleConfirm = () => {
    transitionMutation.mutate(id, {
      onSuccess: () => {
        router.push(`/learning/vocabulary/cam-method/sessions/${id}/contextualization`);
      }
    });
    setShowConfirmAlert(false);
  };

  const handleLocalWordUpdate = (updated: WordEntry) => {
    if (editingIndex === null) return;
    const newWords = [...localWords];
    newWords[editingIndex] = updated;
    setLocalWords(newWords);
    setDirtyIndexes(prev => new Set(prev).add(editingIndex));
    setEditingIndex(null);
  };

  const handleBatchSave = () => {
    updateMutation.mutate({ id, words: localWords });
  };

  const handleDiscardChanges = () => {
    setLocalWords(words);
    setDirtyIndexes(new Set());
  };

  const currentPhaseIndex = Object.values(SessionPhase).indexOf(journey.currentPhase);
  const router = useRouter();

  const isAnyLoading = regenerateMutation.isPending || updateMutation.isPending;

  return (
    <div className="relative space-y-6 pb-10">
      {/* Loading Overlays */}
      {regenerateMutation.isPending && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang tạo danh sách mới..."
            description="AI đang phân tích chủ đề và lựa chọn những từ vựng phù hợp nhất cho trình độ của bạn."
            actions={
                <Button variant="outline" size="sm" onClick={() => router.push('/dashboard')} className="gap-2">
                    <Home size={14} />
                    Về trang chủ
                </Button>
            }
        />
      )}

      {updateMutation.isPending && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang đồng bộ dữ liệu..."
            description="Các thay đổi của bạn đang được chuẩn hóa và lưu trữ an toàn trên hệ thống."
        />
      )}

      {transitionMutation.isPending && (
        <LoadingBlock 
            variant="overlay"
            size="lg"
            align="start"
            title="Đang chuẩn bị bước tiếp theo..."
            description="Hệ thống đang hoàn tất giai đoạn Tìm kiếm và chuẩn bị nội dung cho giai đoạn Ngữ cảnh hoá."
        />
      )}

      <PhaseNavigationHeader 
        phase={SessionPhase.DISCOVERY}
        sessionId={id}
        onNext={isWordsLocked ? undefined : () => transitionMutation.mutate(id, {
          onSuccess: () => {
              router.push(`/learning/vocabulary/cam-method/sessions/${id}/contextualization`);
          }
        })}
        nextLoading={transitionMutation.isPending}
        nextLabel={isWordsLocked ? undefined : "Xác nhận & Chuyển sang Giai đoạn 2"}
        nextIcon={isWordsLocked ? undefined : <CheckCircle size={16} />}
      />

      {/* Header / Stepper & Actions */}
      <Tabs defaultValue="card" className="w-full" onValueChange={(v) => setViewMode(v as any)}>
        <div className="flex items-center justify-between mb-6">
          <TabsList size="sm" className="bg-muted/50 dark:bg-muted/20">
            <TabsTrigger value="card" className="gap-2">
              <LayoutGrid size={14} />
              <span>Thẻ</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <ListIcon size={14} />
              <span>Danh sách</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-4">
            {!isWordsLocked && (
              <div className="flex items-center gap-4">
                {/* Refined Rule of 3 Indicator */}
                    <div className="hidden sm:flex flex-col items-end gap-1">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex flex-col items-end cursor-help group">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-muted-foreground">
                                                Rule of 3
                                            </span>
                                            <div className="flex gap-1">
                                                {[1, 2, 3].map((i) => (
                                                    <div 
                                                        key={i}
                                                        className={cn(
                                                            "h-1.5 w-4 rounded-full transition-all duration-500",
                                                            i <= remainingEdits 
                                                                ? cn(
                                                                    "shadow-sm",
                                                                    remainingEdits === 3 ? "bg-success" : 
                                                                    remainingEdits === 2 ? "bg-warning" : 
                                                                    "bg-destructive"
                                                                  )
                                                                : "bg-muted-foreground/20 dark:bg-muted-foreground/10"
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-xs text-muted-foreground font-medium italic text-right">
                                            Tối ưu tập trung & Dữ liệu đồng nhất
                                        </p>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="max-w-[280px] p-3 space-y-2">
                                    <div className={cn(
                                        "flex items-center gap-2 font-bold",
                                        remainingEdits === 3 ? "text-success" : 
                                        remainingEdits === 2 ? "text-warning" : 
                                        "text-destructive"
                                    )}>
                                        <AlertTriangle size={14} />
                                        <span>Nguyên tắc Rule of 3</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Để đảm bảo tính hiệu quả của phương pháp <b>CAM</b>, bạn chỉ có tối đa <b>3 lần</b> thay đổi nội dung (Tạo lại hoặc Lưu chỉnh sửa). Điều này giúp bạn tập trung vào việc học thay vì sa đà vào việc tinh chỉnh dữ liệu.
                                    </p>
                                    <div className="pt-1 border-t border-border/40">
                                        <p className="text-xs font-bold text-foreground">
                                            {remainingEdits > 0 
                                                ? `Bạn còn ${remainingEdits} lượt thay đổi.` 
                                                : "Bạn đã hết lượt thay đổi cho danh sách này."}
                                        </p>
                                    </div>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>

                    {dirtyIndexes.size > 0 && (
                        <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-300">
                             <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-9 gap-2 text-muted-foreground hover:text-destructive transition-colors"
                                onClick={handleDiscardChanges}
                            >
                                <XCircle size={14} />
                                <span className="hidden sm:inline">Hủy nháp</span>
                            </Button>
                            <Button
                                variant="warning" 
                                size="sm"
                                className="h-9 gap-2 shadow-sm font-bold ring-1 ring-warning/20"
                                onClick={handleBatchSave}
                                disabled={updateMutation.isPending}
                            >
                                <Save size={14} className={updateMutation.isPending ? "animate-pulse" : ""} />
                                <span>Lưu {dirtyIndexes.size} thay đổi</span>
                            </Button>
                        </div>
                    )}

                    <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={() => setShowRegenerateAlert(true)}
                        disabled={remainingEdits <= 0 || isAnyLoading}
                        startIcon={<Sparkles size={14}/>}
                    >
                        Tạo lại danh sách từ
                    </Button>
                </div>
            )}
            
            {isWordsLocked && (
              <Button
                variant="brandPrimary"
                mode="subtle"
                size="sm"
                onClick={() => syncMutation.mutate(id)}
                disabled={syncMutation.isPending}
                startIcon={<RefreshCw size={14} className={cn(syncMutation.isPending && "animate-spin")} />}
              >
                <div className="flex flex-col items-start leading-none gap-0.5">
                  <span className="font-bold">{session.syncStatus?.syncedToWordbook ? "Sync lại Wordbook" : "Sync vào Wordbook"}</span>
                  {session.syncStatus?.syncedToWordbook && session.syncStatus.syncedAt && (
                    <span className="text-xs">
                      Đã sync: {format(new Date(session.syncStatus.syncedAt), 'HH:mm • dd/MM/yyyy')}
                    </span>
                  )}
                </div>
              </Button>
            )}

            <Button 
                className="gap-2" 
                size="sm"
                onClick={() => setShowConfirmAlert(true)} 
                isLoading={transitionMutation.isPending}
                disabled={isWordsLocked || dirtyIndexes.size > 0}
                startIcon={!transitionMutation.isPending && (isWordsLocked ? <Lock size={14} /> : <CheckCircle size={14} />)}
            >
                {isWordsLocked ? "Đã khóa từ vựng" : "Xác nhận danh sách"}
            </Button>
          </div>
        </div>

        <TabsContent value="card">
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {localWords.map((word: WordEntry, index: number) => (
              <Card 
                key={index} 
                variant={dirtyIndexes.has(index) ? "warning" : "default"}
                className="overflow-hidden hover:shadow-md transition-all duration-300"
              >
                <div className="p-4 space-y-3">
                    {dirtyIndexes.has(index) && (
                        <div className="flex items-center gap-1.5 mb-2 py-0.5 px-2 bg-warning/10 text-warning dark:bg-warning/20 text-xs font-bold rounded-full w-fit animate-pulse">
                            <History size={10} />
                            Đã thay đổi chưa lưu
                        </div>
                    )}
                    {/* Word Header */}
                    <div className="flex justify-between items-center">
                        <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                            <h2 className="text-xl font-bold text-primary shrink-0">{toSentenceCase(word.word)}</h2>
                            <WordPOSTag pos={word.pos} variant="solid" />
                            <WordTranscription transcription={word.transliteration} size="sm" />
                            <TTSButton text={word.word} size={12} className="p-1" />
                        </div>
                        {!isWordsLocked && (
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                                onClick={() => setEditingIndex(index)}
                                disabled={remainingEdits <= 0}
                            >
                                <Edit3 size={16} />
                            </Button>
                        )}
                    </div>

                    {/* Definitions */}
                    <div className="space-y-3 font-sans">
                        <div className="flex gap-2.5">
                            <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary-subtle text-primary flex items-center justify-center mt-1">V</span>
                            <p className="text-sm text-foreground font-bold">
                                {word.definition?.vi || ""}
                            </p>
                        </div>
                        {word.definition?.en && (
                          <div className="flex gap-2.5">
                              <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20">E</span>
                              <p className="text-xs text-muted-foreground font-medium italic">
                                  {word.definition.en}
                              </p>
                          </div>
                        )}
                    </div>

                    {/* Examples */}
                    {(word.example?.en || word.example?.vi) && (
                      <div className="relative pl-5 space-y-2 mt-2">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-subtle rounded-full" />
                          {word.example?.en && (
                            <div className="flex items-start gap-2">
                                <p className="text-sm text-foreground/80 font-medium italic">
                                    "
                                    <HighlightedText 
                                        text={word.example.en} 
                                        highlights={word.word} 
                                        highlightClassName="text-primary underline-offset-4"
                                    />
                                    "
                                </p>
                                <TTSButton text={word.example.en} size={12} className="p-1 mt-0.5 shrink-0" />
                            </div>
                          )}
                          {word.example?.vi && (
                            <p className="text-xs text-muted-foreground font-medium">
                                {word.example.vi}
                            </p>
                          )}
                      </div>
                    )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list">
          <Card className="overflow-hidden border-border/60 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500 dark:border-border/40">
            <div className="divide-y divide-border/40 dark:divide-border/20">
              {localWords.map((word: WordEntry, index: number) => (
                <div 
                    key={index} 
                    className={cn(
                        "flex gap-4 p-3 hover:bg-muted/30 transition-colors group dark:hover:bg-muted/10",
                        dirtyIndexes.has(index) && "bg-warning/5"
                    )}
                >
                  <div className="w-8 shrink-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-muted-foreground group-hover:text-primary transition-colors">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-base text-foreground capitalize">{word.word}</span>
                      <WordPOSTag pos={word.pos} variant="solid" />
                      <WordTranscription transcription={word.transliteration} size="sm" />
                      <TTSButton text={word.word} size={12} className="p-1" />
                      {dirtyIndexes.has(index) && (
                        <span className="text-xs px-1.5 py-0.5 bg-warning/20 text-warning dark:bg-warning/30 font-bold rounded animate-pulse">
                            Nháp
                        </span>
                      )}
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center gap-x-6 gap-y-1">
                      <p className="text-sm font-medium text-foreground max-w-[50%]">
                        {word.definition?.vi || ""}
                      </p>
                      <p className="text-xs text-muted-foreground italic border-l border-border pl-4 hidden md:block">
                        {word.example?.en || ""}
                      </p>
                    </div>
                  </div>

                  {!isWordsLocked && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setEditingIndex(index)}
                      disabled={remainingEdits <= 0}
                    >
                      <Edit3 size={14} />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {editingIndex !== null && (
        <EditWordDialog
            word={localWords[editingIndex]}
            open={editingIndex !== null}
            onOpenChange={(open) => !open && setEditingIndex(null)}
            onSave={(updated) => handleLocalWordUpdate(updated)}
        />
      )}

      {/* AlertDialogs for Confirmations */}
      <AlertDialog open={showRegenerateAlert} onOpenChange={setShowRegenerateAlert}>
        <AlertDialogContent variant="warning">
          <AlertDialogHeader>
            <AlertDialogTitle>Tạo lại danh sách từ vựng?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này sẽ tạo lại toàn bộ danh sách từ vựng mới và được tính là <b>1 lần chỉnh sửa</b> trong Rule of 3.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={handleRegenerate}>Đồng ý tạo lại</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showConfirmAlert} onOpenChange={setShowConfirmAlert}>
        <AlertDialogContent variant="success">
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận danh sách từ vựng?</AlertDialogTitle>
            <AlertDialogDescription>
              Sau khi xác nhận, bạn sẽ không thể chỉnh sửa danh sách này nữa và sẽ chuyển sang giai đoạn tiếp theo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kiểm tra lại</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Xác nhận ngay</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};
