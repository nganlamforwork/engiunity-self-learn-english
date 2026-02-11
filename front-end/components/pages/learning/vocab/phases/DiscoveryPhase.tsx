"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, WordEntry } from '@/types/vocab';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  RotateCw, 
  CheckCircle, 
  Edit3, 
  Lock, 
  Volume2,
  AlertTriangle 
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
import { EditWordDialog } from './EditWordDialog';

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

  const regenerateMutation = useRegenerateVocabulary();
  const updateMutation = useUpdateVocabulary();
  const confirmMutation = useConfirmVocabulary();

  const handlePlayAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleRegenerate = () => {
    if (confirm("Bạn có chắc chắn muốn tạo lại toàn bộ danh sách từ vựng? Hành động này sẽ được tính là 1 lần chỉnh sửa.")) {
      regenerateMutation.mutate(id);
    }
  };

  const handleConfirm = () => {
    if (confirm("Xác nhận danh sách từ vựng này? Bạn sẽ không thể chỉnh sửa sau khi xác nhận.")) {
      confirmMutation.mutate(id);
    }
  };

  const handleUpdateWord = (updatedWord: WordEntry) => {
    if (editingIndex === null) return;
    
    // Create new array with updated word
    const newWords = [...words];
    newWords[editingIndex] = updatedWord;
    
    // Optimistic update or wait for mutation
    if (confirm("Lưu chỉnh sửa? Hành động này sẽ được tính là 1 lần chỉnh sửa.")) {
        updateMutation.mutate({ id, words: newWords });
        setEditingIndex(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header / StatusBar */}
      <Card className="bg-secondary/20 border-border/60">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="bg-primary/10 p-2 rounded-full text-primary">
                <CheckCircle size={24} />
             </div>
             <div>
                <h2 className="font-bold text-lg">Giai đoạn 1: Khám phá</h2>
                <p className="text-sm text-muted-foreground">Làm quen với từ vựng, ngữ nghĩa và cách phát âm.</p>
             </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm bg-background p-2 rounded-lg border border-border/50 shadow-sm">
             <span className={cn("font-bold", remainingEdits === 0 ? "text-destructive" : "text-primary")}>
                {remainingEdits}
             </span>
             <span className="text-muted-foreground">lượt chỉnh sửa còn lại</span>
             <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <AlertTriangle size={14} className="text-amber-500 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="max-w-xs">Bạn chỉ có 3 lượt để tạo lại hoặc chỉnh sửa danh sách. Hãy cân nhắc kỹ!</p>
                    </TooltipContent>
                </Tooltip>
             </TooltipProvider>
          </div>
        </CardContent>
      </Card>

      {/* Main List */}
      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
        {words.map((word: WordEntry, index: number) => (
          <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
             <div className="p-4 space-y-3">
                {/* Word Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-2xl font-bold text-primary">{word.word}</h3>
                            <span className="text-sm text-muted-foreground italic font-medium">{word.pos}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                             <span className="text-sm font-mono text-muted-foreground bg-secondary/50 px-1.5 rounded">{word.transliteration}</span>
                             <button 
                                onClick={() => handlePlayAudio(word.word)}
                                className="text-primary/70 hover:text-primary transition-colors p-1 rounded-full hover:bg-primary/10"
                                title="Phát âm"
                             >
                                <Volume2 size={16} />
                             </button>
                        </div>
                    </div>
                    {!isWordsLocked && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => setEditingIndex(index)}
                        >
                            <Edit3 size={16} />
                        </Button>
                    )}
                </div>

                {/* Definitions */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                    <div>
                        <p className="text-sm font-medium text-foreground">Definition (EN):</p>
                        <p className="text-sm text-muted-foreground">{word.definition.en}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-foreground">Định nghĩa (VI):</p>
                        <p className="text-sm text-muted-foreground">{word.definition.vi}</p>
                    </div>
                </div>

                {/* Examples */}
                <div className="bg-secondary/20 p-3 rounded-lg space-y-2 mt-2">
                    <div className="flex items-start gap-2">
                        <span className="text-xs font-bold text-primary uppercase mt-0.5">Ex:</span>
                        <div className="space-y-1">
                             <p className="text-sm italic text-foreground/90">{word.example.en} 
                                <button 
                                    onClick={() => handlePlayAudio(word.example.en)}
                                    className="inline-block ml-2 align-middle text-muted-foreground hover:text-primary"
                                >
                                    <Volume2 size={14} />
                                </button>
                             </p>
                             <p className="text-xs text-muted-foreground">{word.example.vi}</p>
                        </div>
                    </div>
                </div>
             </div>
          </Card>
        ))}
      </div>

      {editingIndex !== null && (
        <EditWordDialog
            word={words[editingIndex]}
            open={editingIndex !== null}
            onOpenChange={(open) => !open && setEditingIndex(null)}
            onSave={handleUpdateWord}
        />
      )}

      {/* Actions Footer */}
      <div className="sticky bottom-4 z-10 flex justify-center gap-4 bg-background/80 backdrop-blur-md p-4 rounded-2xl border border-border/50 shadow-lg max-w-2xl mx-auto">
        {!isWordsLocked && (
          <Button 
            variant="outline" 
            onClick={handleRegenerate}
            disabled={remainingEdits <= 0 || regenerateMutation.isPending}
            className="gap-2"
          >
            <RotateCw size={18} className={regenerateMutation.isPending ? "animate-spin" : ""} />
            Tạo lại ({remainingEdits})
          </Button>
        )}
        
        <Button 
            onClick={handleConfirm} 
            disabled={isWordsLocked || confirmMutation.isPending}
            className="gap-2 min-w-[200px] font-bold"
        >
            {isWordsLocked ? (
                <>
                    <Lock size={18} /> Đã khóa
                </>
            ) : (
                <>
                    <CheckCircle size={18} /> Xác nhận danh sách
                </>
            )}
        </Button>
      </div>
    </div>
  );
};
