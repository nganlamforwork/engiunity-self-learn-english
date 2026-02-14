"use client";

import { InteractiveNarrative } from "@/components/ui/interactive-narrative";
import { VocabAnalysis, VocabProductionHistory } from '@/types/vocab';
import { CheckCircle2, Sparkles } from 'lucide-react';
import React from 'react';
import { VocabAnalysisItem } from './VocabAnalysisItem';

interface AICardProps {
  lastAttempt: VocabProductionHistory;
}

export const AICard: React.FC<AICardProps> = ({ lastAttempt }) => (
    <div className="space-y-4 p-6">
        <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-bold text-muted-foreground px-1">
                <Sparkles size={14} className="text-emerald-500" /> Nhận xét tổng quan
            </h4>
            <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/30 rounded-full" />
                <p className="text-sm leading-relaxed text-foreground/80 pl-5 py-1">
                    {lastAttempt.aiEvaluation?.overallFeedback}
                </p>
            </div>
        </div>
        <div className="space-y-3">
                <h4 className="text-sm font-bold text-primary"> Lưu ý ngữ pháp</h4>
                <div className="space-y-2">
                    {lastAttempt.aiEvaluation?.grammarNotes?.length! > 0 ? (
                        <ul className="space-y-1.5">
                            {lastAttempt.aiEvaluation?.grammarNotes?.map((note: string, i: number) => (
                                <li key={i} className="text-muted-foreground flex gap-2">
                                    <span className="text-primary font-bold">•</span>
                                    <span>{note}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm italic text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={16} /> <span>Không phát hiện lỗi ngữ pháp nghiêm trọng.</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-3">
                <h4 className="text-sm font-bold text-primary"> Phân tích từ vựng</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {lastAttempt.aiEvaluation?.vocabAnalysis?.map((item: VocabAnalysis, i: number) => (
                        <VocabAnalysisItem key={i} item={item} />
                    ))}
                </div>
            </div>
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-6">
                {/* Original vs Refined Comparison */}
                <div className="space-y-3">
                    <h4 className="text-sm font-bold text-primary"> Bản viết gốc của bạn</h4>
                    <div className="p-4 rounded-xl border bg-muted/30">
                         <InteractiveNarrative 
                            text={lastAttempt.userParagraph} 
                            variant="simple" 
                         />
                    </div>
                </div>

                {lastAttempt.aiEvaluation?.refinedVersion && (
                    <>
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-primary"> Bản viết đầy đủ (English Refined)</h4>
                            <div className="p-4 rounded-xl border bg-muted/30">
                                <InteractiveNarrative 
                                    text={lastAttempt.aiEvaluation.refinedVersion.text} 
                                    variant="simple" 
                                />
                            </div>
                        </div>

                        <div>
                            <h5 className="text-xs font-bold text-primary mb-2">Điểm hay từ bài mẫu:</h5>
                            <ul className="space-y-1.5">
                                {lastAttempt.aiEvaluation?.refinedVersion?.improvements.map((improvement: string, i: number) => (
                                    <li key={i} className="text-xs text-muted-foreground flex gap-2">
                                        <span className="text-primary font-bold">•</span>
                                        <span>{improvement}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </>
                )}
            </div>
        </div>
    </div>
);
