"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PanelRightClose, CheckCircle2 } from 'lucide-react';
import { WordPOSTag } from '@/components/ui/word-pos-tag';
import { TTSButton } from '@/components/ui/tts-button';
import { cn } from '@/lib/utils';

interface VocabularyListProps {
  words: any[];
  draft: string;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
  words,
  draft,
  isSidebarOpen,
  setIsSidebarOpen,
}) => {
  return (
    <div className={cn(
      "h-full transition-all duration-500 ease-in-out shrink-0",
      isSidebarOpen ? "w-full lg:w-[350px] xl:w-[400px] opacity-100 translate-x-0" : "w-0 opacity-0 overflow-hidden"
    )}>
      <Card className="sticky top-20">
        <CardHeader className="py-4">
          <CardTitle className="text-base flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => setIsSidebarOpen(false)}
                title="Thu gọn"
              >
                <PanelRightClose size={16} />
              </Button>
              <span>Danh sách từ vựng</span>
              <Badge variant="secondary" className="bg-muted text-muted-foreground border-none px-2 py-0 h-5 text-xs font-medium">{words.length} từ</Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px] px-4 pb-4">
            <div className="space-y-3 pt-4">
              {words.map((word, i) => {
                const isUsed = draft.toLowerCase().includes(word.word.toLowerCase());
                
                return (
                  <div 
                    key={i} 
                    className={cn(
                      "p-3 rounded-xl border transition-all duration-300",
                      isUsed 
                        ? "bg-emerald-500/5 border-emerald-500/20 shadow-[0_0_15px_-5px_rgba(16,185,129,0.1)] dark:bg-emerald-500/10 dark:border-emerald-500/30" 
                        : "bg-muted"
                    )}
                  >
                    <div className="flex items-start justify-between mb-1 gap-2">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "font-bold text-sm",
                            isUsed ? "text-emerald-600 dark:text-emerald-400" : "text-foreground/70"
                          )}>
                            {word.word}
                          </span>
                          {word.pos && (
                            <WordPOSTag pos={word.pos} variant="solid" />
                          )}
                          <TTSButton text={word.word} size={14}/>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">{word.definition.vi}</p>
                      </div>
                      {isUsed && <CheckCircle2 size={16} className="text-emerald-500 animate-in zoom-in-50 duration-300" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
