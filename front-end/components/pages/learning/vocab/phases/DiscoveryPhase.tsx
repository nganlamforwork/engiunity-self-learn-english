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
  AlertTriangle,
  LayoutGrid,
  List as ListIcon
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TTSButton } from '@/components/ui/tts-button';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { WordPOSTag } from '@/components/ui/word-pos-tag';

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
    <div className="space-y-6 pb-10">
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

      <Tabs defaultValue="card" className="w-full" onValueChange={(v) => setViewMode(v as any)}>
        <div className="flex justify-start mb-4">
          <TabsList size="sm" className="bg-muted/50">
            <TabsTrigger value="card" className="gap-2">
              <LayoutGrid size={14} />
              <span>Dạng thẻ</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <ListIcon size={14} />
              <span>Dạng danh sách</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="card">
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
            {words.map((word: WordEntry, index: number) => (
              <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-4 space-y-3">
                    {/* Word Header */}
                    <div className="flex justify-between items-center">
                        <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                            <h2 className="text-xl font-bold text-primary shrink-0">{word.word}</h2>
                            <WordPOSTag pos={word.pos} variant="solid" />
                            <span className="text-xs font-mono text-muted-foreground bg-secondary/50 px-1.5 rounded">{word.transliteration}</span>
                            <TTSButton text={word.word} size={12} className="p-1" />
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
                    <div className="space-y-3">
                        <div className="flex gap-2.5">
                            <span className="shrink-0 text-[10px] font-black w-4 h-4 rounded-full bg-primary/5 text-primary flex items-center justify-center mt-1">V</span>
                            <p className="text-sm text-foreground font-bold">
                                {word.definition.vi}
                            </p>
                        </div>
                        <div className="flex gap-2.5">
                            <span className="shrink-0 text-[10px] font-black w-4 h-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center mt-0.5">E</span>
                            <p className="text-xs text-muted-foreground font-medium italic">
                                {word.definition.en}
                            </p>
                        </div>
                    </div>

                    {/* Examples */}
                    <div className="relative pl-5 space-y-2 mt-2">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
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
                        <p className="text-xs text-muted-foreground">
                            {word.example.vi}
                        </p>
                    </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list">
          <Card className="overflow-hidden border-border/60 shadow-sm">
            <div className="divide-y divide-border/40">
              {words.map((word: WordEntry, index: number) => (
                <div key={index} className="flex gap-4 p-3 hover:bg-muted/30 transition-colors group">
                  <div className="w-8 shrink-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-muted-foreground group-hover:text-primary transition-colors">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-base text-foreground">{word.word}</span>
                      <WordPOSTag pos={word.pos} variant="solid" />
                      <span className="text-xs font-mono text-muted-foreground">/{word.transliteration}/</span>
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
