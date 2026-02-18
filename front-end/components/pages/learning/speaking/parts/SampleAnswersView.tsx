'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TTSButton } from "@/components/ui/tts-button";
import { getIELTSBandInfo } from "@/lib/constants/ielts-mapping";
import { cn } from "@/lib/utils";
import { SuggestedVersion } from "@/types/speaking-simulation";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { HelpCircle, History, Plus, Sparkles } from 'lucide-react';
import { Part2ResponseView } from "./Part2ResponseView";
import { SimpleQuestionsAndAnswersView } from "./SimpleQuestionsAndAnswersView";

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
      <div className="flex items-end justify-between gap-4">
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
                    <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-subtle text-primary font-black text-xs shrink-0">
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

                  <div className="flex items-center">
                    {(() => {
                      const bandInfo = getIELTSBandInfo(set.bandScore);
                      const levelColors: Record<string, string> = {
                        'A1': 'bg-cyan-subtle text-cyan border-cyan',
                        'A2': 'bg-info-subtle text-info border-info',
                        'B1': 'bg-warning-subtle text-warning border-warning',
                        'B2': 'bg-warning-subtle text-warning border-warning',
                        'C1': 'bg-success-subtle text-success border-success',
                        'C2': 'bg-pink-subtle text-pink border-pink',
                      };
                      const colorClass = levelColors[bandInfo.cefr] || 'bg-secondary text-secondary-foreground border-border';
                      
                      return (
                        <div className={cn(
                          "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border transition-all duration-300",
                          colorClass
                        )}>
                          Band {set.bandScore.toFixed(1)}
                          {set.targetBandIncrement && (
                            <span className="ml-1 opacity-80 font-medium">
                              (+{set.targetBandIncrement.toFixed(1)})
                            </span>
                          )}
                        </div>
                      );
                    })()}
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
                    <Part2ResponseView 
                      title="AI Suggested Answer"
                      icon={Sparkles}
                      content={set.responses[0]?.content || "Không có nội dung mẫu."}
                      explanation={set.responses[0]?.explanation}
                      showTTS={true}
                    />
                  </div>
                ) : (
                  <SimpleQuestionsAndAnswersView 
                    questions={partDetails.questions || []}
                    responses={set.responses.map(r => ({
                      questionId: r.questionId || "", // Ensure non-optional for the view component
                      responseText: r.content,
                      explanation: r.explanation
                    }))}
                  />
                )}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

    </div>
  );
}
