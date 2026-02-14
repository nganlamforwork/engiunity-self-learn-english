"use client";

import { Badge } from '@/components/ui/badge';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { cn } from '@/lib/utils';
import { VocabAnalysis } from '@/types/vocab';
import { AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import React, { useState } from 'react';

interface VocabAnalysisItemProps {
  item: VocabAnalysis;
}

export const VocabAnalysisItem: React.FC<VocabAnalysisItemProps> = ({ item }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const used = item.used;
    const correctContext = item.correctContext;

    return (
        <div 
            className={cn(
                "p-3 rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden group",
                used 
                    ? correctContext 
                        ? "bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40" 
                        : "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40"
                    : "bg-muted/30 border-dashed border-muted-foreground/20 opacity-60 hover:opacity-100"
            )}
            onClick={() => used && setIsExpanded(!isExpanded)}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">{item.word}</span>
                </div>
                {used ? (
                    <div className="flex items-center gap-2">
                        {correctContext ? (
                            <CheckCircle2 size={14} className="text-emerald-500" />
                        ) : (
                            <AlertCircle size={14} className="text-amber-500" />
                        )}
                        <ChevronRight 
                            size={12} 
                            className={cn(
                                "text-muted-foreground/50 transition-transform duration-300",
                                isExpanded && "rotate-90"
                            )} 
                        />
                    </div>
                ) : (
                    <Badge variant="secondary">Chưa dùng</Badge>
                )}
            </div>

            {used && isExpanded && (
                <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    {item.userSentence && (
                            <HighlightedText 
                                text={`"${item.userSentence}"`}
                                byAsterisks
                                variant="ghost"
                                className="text-xs italic"
                            />
                    )}
                    
                    <div className="space-y-2">
                        <div className="space-y-1">
                            <p className="text-xs font-bold">Phản hồi</p>
                                <HighlightedText 
                                    text={item.comment}
                                    byAsterisks
                                    variant="ghost"
                                    className="text-xs text-muted-foreground"
                                /> 
                        </div>
                        {item.suggestion && (
                            <div className="space-y-1">
                                <p className="text-xs font-bold">AI Gợi ý</p>
                                    <HighlightedText 
                                        text={item.suggestion}
                                        byAsterisks
                                        variant="ghost"
                                        className="text-xs text-muted-foreground"
                                    />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
