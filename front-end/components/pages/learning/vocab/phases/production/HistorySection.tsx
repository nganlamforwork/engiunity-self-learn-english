"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from '@/lib/utils';
import { VocabProductionHistory } from '@/types/vocab';
import { Clock } from 'lucide-react';
import React, { useState } from 'react';
import { AICard } from './AICard';

interface HistorySectionProps {
  history: VocabProductionHistory[];
}

export const HistorySection: React.FC<HistorySectionProps> = ({ history }) => {
    const [expandedItem, setExpandedItem] = useState<string | undefined>(`item-0`);
    
    return (
        <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
            <Accordion 
                type="single" 
                collapsible 
                value={expandedItem} 
                onValueChange={setExpandedItem}
                className="space-y-3"
            >
                {[...history].reverse().map((attempt: VocabProductionHistory, index: number) => {
                    const itemId = `item-${index}`;
                    
                    return (
                        <AccordionItem 
                            key={attempt.id || index} 
                            value={itemId}
                            className="rounded-xl border"
                        >
                            <AccordionTrigger className="hover:no-underline p-0 px-5 py-4">
                                <div className="flex items-center justify-between w-full pr-4">
                                    <div className="flex items-center gap-4">
                                        {/* Horizontal Attempt Counter */}
                                        <div className="flex items-center gap-2 text-md px-3 py-1.5 bg-muted rounded-lg border border-border/40 shadow-sm group-hover:bg-primary/5 transition-colors">
                                            <span className="font-medium text-muted-foreground">Lần</span>
                                            <span className="font-black text-foreground"> {attempt.attemptIndex} </span>
                                        </div>

                                        {/* Prominent Score */}
                                        <div className={cn(
                                            "text-lg font-black",
                                            attempt.aiEvaluation?.score! >= 80 ? "text-emerald-600" :
                                            attempt.aiEvaluation?.score! >= 50 ? "text-amber-600" :
                                            "text-red-600"
                                        )}>
                                            {attempt.aiEvaluation?.score} điểm
                                        </div>

                                        {/* Readable Time */}
                                        <div className="flex items-center gap-1 text-sm">
                                            <Clock size={14} className="opacity-50" />
                                            <span className="font-bold opacity-50 mr-1">Nộp lúc:</span>
                                            <span>
                                                {new Date(attempt.createdAt).toLocaleTimeString('vi-VN', {  
                                                    hour: '2-digit', minute: '2-digit'
                                                })}
                                            </span>
                                            <span className="mx-1">-</span>
                                            <span>
                                                {new Date(attempt.createdAt).toLocaleDateString('vi-VN', { 
                                                    day: '2-digit', month: '2-digit', year: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-0 border-t border-border/40">
                                <AICard lastAttempt={attempt} />
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
        </div>
    );
};
