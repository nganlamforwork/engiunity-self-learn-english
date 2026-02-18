'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TTSButton } from "@/components/ui/tts-button";
import { SuggestedVersion } from "@/types/speaking-simulation";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { HelpCircle, History, Info, Plus, Sparkles } from 'lucide-react';

interface SampleAnswersViewProps {
  partNumber: number;
  partDetails: any;
  suggestionHistory: SuggestedVersion[];
  onReGenerate: () => void;
  hideReGenerate?: boolean;
}

export function SampleAnswersView({
  partNumber,
  partDetails,
  suggestionHistory,
  onReGenerate,
  hideReGenerate = false,
}: SampleAnswersViewProps) {
  const reversedSets = [...suggestionHistory].reverse();
  const isPart2 = partNumber === 2;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-lg text-foreground">Lịch sử tạo gợi ý từ AI</h3>
        </div>
        {!hideReGenerate && (
          <Button 
              size="sm" 
              onClick={onReGenerate}
              startIcon={<Plus />}
          >
              Tạo câu trả lời mẫu mới
          </Button>
        )}
      </div>
      <Accordion 
        type="single" 
        collapsible 
        defaultValue={`version-${reversedSets.length - 1}`} 
        className="w-full space-y-4"
      >
        {reversedSets.map((set, rIdx) => {
          const idx = suggestionHistory.length - 1 - rIdx;
          const dateStr = format(new Date(set.generatedAt), "HH:mm • dd/MM/yyyy", { locale: vi });
          
          return (
            <AccordionItem 
              key={idx} 
              value={`version-${idx}`} 
            >
              <AccordionTrigger>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-2 pr-4 text-left">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-black text-xs shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-bold text-foreground text-md">
                        {set.type === 'CREATE' ? 'Tạo mới hoàn toàn' : 'Cải thiện câu trả lời'}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <History size={14}/>
                        {dateStr}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge>
                      Band {set.bandScore.toFixed(1)}
                    </Badge>
                    {set.targetBandIncrement && (
                      <Badge variant="secondary">
                          + {set.targetBandIncrement} Band
                      </Badge>
                    )}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {isPart2 ? (
                  <div className="space-y-4">
                    {/* Cue Card Recap - Standalone */}
                    <Card className="p-4">
                      <div className="flex items-center w-full mb-4 gap-2">
                          <HelpCircle className="h-5 w-5 text-primary" />
                          <span className="font-bold text-foreground">Cue Card Topic</span> 
                          <TTSButton text={partDetails.cueCard?.instructions || ''} size={16} />
                      </div>
                      
                      <div className="space-y-3">
                        <p className="text-base text-foreground">{partDetails.cueCard?.instructions}</p>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground italic">You should say:</p>
                          <ul className="space-y-1 pl-5">
                            {partDetails.cueCard?.bulletPoints.map((bullet: string, idx: number) => (
                              <li key={idx} className="list-disc text-sm">{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-4 space-y-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-primary" />
                          <span className="font-bold text-foreground">Câu trả lời gợi ý từ AI</span>
                          <TTSButton text={set.responses[0]?.content || ''} size={16} />
                        </div>
                      
                      <div className="space-y-4">
                        <div className="bg-muted p-4 rounded-xl">
                            <p className="leading-relaxed text-foreground italic">
                            {set.responses[0]?.content || 'Không có nội dung mẫu. Có thể lỗi đến từ hệ thống, hãy thử tạo lại.'}
                            </p>
                        </div>

                        {set.responses[0]?.explanation && set.responses[0].explanation.length > 0 && (
                          <div className="space-y-2 p-4 border rounded-xl bg-info-subtle border-info">
                              <p className="text-sm font-bold text-info">Điểm cải thiện & Cấu trúc</p>
                              <ul className="space-y-1.5 list-disc list-outside ml-3">
                                  {set.responses[0].explanation.map((item, i) => (
                                      <li key={i} className="text-sm italic">
                                          {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {partDetails.questions?.map((q: any, qIdx: number) => {
                      const sample = set.responses.find(r => r.questionId === q.id);
                      return (
                        <div key={q.id} className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary font-black text-xs shrink-0 border border-primary/20">
                              Q{qIdx + 1}
                            </span>
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                <p className="font-bold text-foreground text-sm truncate">{q.questionText}</p>
                                <TTSButton text={q.questionText} size={14} />
                            </div>
                          </div>
                          <div className="ml-9 space-y-4">
                            <div className="flex items-start justify-between gap-4 bg-muted/30 p-4 rounded-xl border group/tts relative">
                                <p className="text-base leading-relaxed text-foreground italic flex-1">
                                  "{sample?.content || 'Không có câu trả lời mẫu cho câu hỏi này.'}"
                                </p>
                                <TTSButton text={sample?.content || ''} size={18} className="mt-1" />
                            </div>

                            {sample?.explanation && sample.explanation.length > 0 && (
                              <div className="flex gap-3 p-4 border rounded-xl bg-info/5 border-info/20">
                                <Info className="h-4 w-4 text-info shrink-0 mt-0.5" />
                                <div className="space-y-2 text-sm flex-1">
                                  <p className="font-bold text-info text-xs uppercase">Gợi ý cải thiện từ AI</p>
                                  <ul className="space-y-1.5 list-disc list-outside ml-3.5">
                                      {sample.explanation.map((item, i) => (
                                          <li key={i} className="text-muted-foreground text-xs leading-relaxed italic">
                                              {item}
                                          </li>
                                      ))}
                                  </ul>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

    </div>
  );
}
