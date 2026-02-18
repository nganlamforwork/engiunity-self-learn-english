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
import { HelpCircle, History, Info, Lightbulb, Plus } from 'lucide-react';

interface SampleAnswersViewProps {
  partNumber: number;
  partDetails: any;
  suggestionHistory: SuggestedVersion[];
  onReGenerate: () => void;
}

export function SampleAnswersView({
  partNumber,
  partDetails,
  suggestionHistory,
  onReGenerate,
}: SampleAnswersViewProps) {
  const reversedSets = [...suggestionHistory].reverse();
  const isPart2 = partNumber === 2;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-lg text-foreground">Lịch sử tạo gợi ý AI</h3>
        </div>
        <Button 
            variant="brandPrimary" 
            size="sm" 
            onClick={onReGenerate}
            className="rounded-lg h-9 text-xs gap-2"
        >
            <Plus className="h-3.5 w-3.5" />
            Tạo bản mới
        </Button>
      </div>

      <Accordion 
        type="single" 
        collapsible 
        defaultValue={`version-${reversedSets.length - 1}`} 
        className="w-full space-y-4"
      >
        {reversedSets.map((set, rIdx) => {
          const idx = suggestionHistory.length - 1 - rIdx;
          const dateStr = format(new Date(set.generatedAt), "HH:mm, dd/MM/yyyy", { locale: vi });
          
          return (
            <AccordionItem 
              key={idx} 
              value={`version-${idx}`} 
              className="border rounded-2xl overflow-hidden bg-card transition-all data-[state=open]:border-primary/20 data-[state=open]:shadow-sm"
            >
              <AccordionTrigger className="hover:no-underline px-5 py-4 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3 pr-4 text-left">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-primary/10 text-primary font-black text-xs shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-bold text-foreground text-sm uppercase tracking-tight">
                        {set.type === 'CREATE' ? 'Tạo mới hoàn toàn' : 'Cải thiện câu trả lời'}
                      </p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                        <History className="h-2.5 w-2.5" />
                        {dateStr}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="brandPrimary" className="text-[10px] h-5 uppercase px-1.5 font-black">
                      Band {set.bandScore.toFixed(1)}
                    </Badge>
                    {set.targetBandIncrement && (
                      <Badge variant="outline" className="text-[10px] h-5 border-primary/20 text-primary font-bold">
                          +{set.targetBandIncrement} Band
                      </Badge>
                    )}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-6 space-y-6 animate-in slide-in-from-top-2 duration-300">
                <div className="h-px w-full bg-border mb-6" />
                
                {isPart2 ? (
                  <div className="space-y-6">
                    {/* Cue Card Recap */}
                    <Card className="p-5 border-dashed bg-muted/20">
                      <div className="flex items-center gap-2 mb-3">
                        <HelpCircle className="h-4 w-4 text-primary" />
                        <span className="text-xs font-bold text-foreground uppercase tracking-tight">Cue Card Topic</span>
                        <TTSButton text={partDetails.cueCard?.instructions || ''} size={14} />
                      </div>
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-foreground">{partDetails.cueCard?.instructions}</p>
                        {partDetails.cueCard?.bulletPoints && partDetails.cueCard.bulletPoints.length > 0 && (
                          <div className="space-y-1.5 ml-4">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide italic">You should say:</p>
                            <ul className="space-y-1 pl-4">
                              {partDetails.cueCard.bulletPoints.map((bullet: string, bIdx: number) => (
                                <li key={bIdx} className="list-disc text-xs text-muted-foreground">{bullet}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>

                    <Card className="p-0 border-none shadow-none bg-transparent space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-primary" />
                          <span className="font-bold text-foreground">Sample Response</span>
                        </div>
                        <TTSButton text={set.responses[0]?.content || ''} />
                      </div>
                      
                      <div className="space-y-6">
                        <div className="bg-muted/30 p-4 rounded-xl border">
                            <p className="leading-relaxed text-foreground whitespace-pre-wrap italic">
                            {set.responses[0]?.content || 'Không có nội dung mẫu.'}
                            </p>
                        </div>

                        {set.responses[0]?.explanation && set.responses[0].explanation.length > 0 && (
                          <div className="flex gap-3 p-4 border rounded-xl bg-info/5 border-info/20">
                            <Info className="h-5 w-5 text-info shrink-0 mt-0.5" />
                            <div className="space-y-2 flex-1">
                              <p className="text-[10px] font-bold text-info uppercase tracking-wider">Điểm cải thiện & Cấu trúc</p>
                              <ul className="space-y-1.5 list-disc list-outside ml-3.5">
                                  {set.responses[0].explanation.map((item, i) => (
                                      <li key={i} className="text-sm text-foreground/80 leading-relaxed italic">
                                          {item}
                                      </li>
                                  ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {partDetails.questions?.map((q: any, qIdx: number) => {
                      const sample = set.responses.find(r => r.questionId === q.id);
                      return (
                        <div key={q.id} className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary/10 text-primary font-black text-[10px] shrink-0 border border-primary/20">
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
                                  <p className="font-bold text-info text-[10px] uppercase">Gợi ý cải thiện từ AI</p>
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

      {/* Suggestion Note */}
      <div className="p-4 rounded-2xl border-2 border-dashed border-muted flex items-start gap-4 bg-muted/5">
          <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
              <Lightbulb className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-xs text-muted-foreground leading-relaxed py-1">
              <p className="font-bold mb-1 text-foreground">Học tập từ câu trả lời mẫu:</p>
              Hãy chú ý cách AI sử dụng từ vựng nâng cao (Lexical Resource) và các cấu trúc câu phức (Grammatical Range) để nâng band điểm. Bạn có thể sử dụng nút Loa để nghe cách phát âm và nhấn trọng âm lý tưởng.
          </div>
      </div>
    </div>
  );
}
