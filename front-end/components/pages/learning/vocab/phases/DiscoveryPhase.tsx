"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, WordEntry, SessionPhase, SessionStatus } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  RotateCw, 
  CheckCircle, 
  Edit3, 
  Lock, 
  AlertTriangle,
  LayoutGrid,
  List as ListIcon,
  Brain,
  PenTool,
  BookOpen
} from 'lucide-react';
import { 
  useRegenerateVocabulary, 
  useUpdateVocabulary, 
  useConfirmVocabulary 
} from '@/hooks/features/use-vocab-sessions';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { EditWordDialog } from './EditWordDialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TTSButton } from '@/components/ui/tts-button';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { WordTranscription } from '@/components/ui/word-transcription';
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

  const regenerateMutation = useRegenerateVocabulary();
  const updateMutation = useUpdateVocabulary();
  const confirmMutation = useConfirmVocabulary();

  const [showRegenerateAlert, setShowRegenerateAlert] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [pendingWordUpdate, setPendingWordUpdate] = useState<WordEntry | null>(null);

  const handleRegenerate = () => {
    regenerateMutation.mutate(id);
    setShowRegenerateAlert(false);
  };

  const handleConfirm = () => {
    confirmMutation.mutate(id);
    setShowConfirmAlert(false);
  };

  const handleUpdateWord = () => {
    if (editingIndex === null || !pendingWordUpdate) return;
    updateMutation.mutate({ id, words: words.map((w, i) => i === editingIndex ? pendingWordUpdate : w) });
    setEditingIndex(null);
    setPendingWordUpdate(null);
  };

  const currentPhaseIndex = Object.values(SessionPhase).indexOf(journey.currentPhase);

  return (
    <div className="space-y-6 pb-10">
      {/* Header / Stepper & Actions */}
      <Tabs defaultValue="card" className="w-full" onValueChange={(v) => setViewMode(v as any)}>
        <div className="flex items-center justify-between mb-6">
          <TabsList size="sm" className="bg-muted/50 dark:bg-muted/20">
            <TabsTrigger value="card" className="gap-2">
              <LayoutGrid size={14} />
              <span>Dạng thẻ</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <ListIcon size={14} />
              <span>Dạng danh sách</span>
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
                                            <span className="text-xs font-black uppercase text-muted-foreground">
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
                                        <p className="text-xs text-muted-foreground font-medium italic">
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

                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowRegenerateAlert(true)}
                        disabled={remainingEdits <= 0 || regenerateMutation.isPending}
                        startIcon={<RotateCw size={14} className={regenerateMutation.isPending ? "animate-spin" : ""} />}
                    >
                        Tạo lại danh sách
                    </Button>
                </div>
            )}
            
            <Button 
                size="sm"
                onClick={() => setShowConfirmAlert(true)} 
                disabled={isWordsLocked || confirmMutation.isPending}
                startIcon={isWordsLocked ? <Lock size={14} /> : <CheckCircle size={14} />}
            >
                {isWordsLocked ? (
                    <>Đã khóa</>
                ) : (
                    <>Xác nhận & Tiếp tục</>
                )}
            </Button>
          </div>
        </div>

        <TabsContent value="card">
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {words.map((word: WordEntry, index: number) => (
              <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-4 space-y-3">
                    {/* Word Header */}
                    <div className="flex justify-between items-center">
                        <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                            <h2 className="text-xl font-bold text-primary shrink-0">{word.word}</h2>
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
                            >
                                <Edit3 size={16} />
                            </Button>
                        )}
                    </div>

                    {/* Definitions */}
                    <div className="space-y-3 font-sans">
                        <div className="flex gap-2.5">
                            <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1 dark:bg-primary/20">V</span>
                            <p className="text-sm text-foreground font-bold">
                                {word.definition.vi}
                            </p>
                        </div>
                        <div className="flex gap-2.5">
                            <span className="shrink-0 text-xs font-black w-4 h-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5 dark:bg-muted/20">E</span>
                            <p className="text-xs text-muted-foreground font-medium italic">
                                {word.definition.en}
                            </p>
                        </div>
                    </div>

                    {/* Examples */}
                    <div className="relative pl-5 space-y-2 mt-2">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full dark:bg-primary/30" />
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
                        <p className="text-xs text-muted-foreground font-medium">
                            {word.example.vi}
                        </p>
                    </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list">
          <Card className="overflow-hidden border-border/60 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500 dark:border-border/40">
            <div className="divide-y divide-border/40 dark:divide-border/20">
              {words.map((word: WordEntry, index: number) => (
                <div key={index} className="flex gap-4 p-3 hover:bg-muted/30 transition-colors group dark:hover:bg-muted/10">
                  <div className="w-8 shrink-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-muted-foreground group-hover:text-primary transition-colors">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-base text-foreground">{word.word}</span>
                      <WordPOSTag pos={word.pos} variant="solid" />
                      <WordTranscription transcription={word.transliteration} size="sm" />
                      <TTSButton text={word.word} size={12} className="p-1" />
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center gap-x-6 gap-y-1">
                      <p className="text-sm font-medium text-foreground/80 line-clamp-1">
                        {word.definition.vi}
                      </p>
                      <p className="text-xs text-muted-foreground italic line-clamp-1 border-l border-border pl-4 hidden md:block">
                        {word.example.en}
                      </p>
                    </div>
                  </div>

                  {!isWordsLocked && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setEditingIndex(index)}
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
            word={words[editingIndex]}
            open={editingIndex !== null}
            onOpenChange={(open) => !open && setEditingIndex(null)}
            onSave={(updated) => setPendingWordUpdate(updated)}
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

      <AlertDialog open={!!pendingWordUpdate} onOpenChange={(open) => !open && setPendingWordUpdate(null)}>
        <AlertDialogContent variant="warning">
          <AlertDialogHeader>
            <AlertDialogTitle>Lưu chỉnh sửa từ vựng?</AlertDialogTitle>
            <AlertDialogDescription>
              Việc lưu chỉnh sửa sẽ được tính là <b>1 lần chỉnh sửa</b> trong Rule of 3.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Tiếp tục sửa</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpdateWord}>Lưu thay đổi</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
