'use client';

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { TTSButton } from "@/components/ui/tts-button";

interface SimpleQuestionsAndAnswersViewProps {
  questions: Array<{
    id: string;
    questionText: string;
  }>;
  responses: Array<{
    questionId: string;
    responseText: string;
  }>;
}

export function SimpleQuestionsAndAnswersView({
  questions,
  responses,
}: SimpleQuestionsAndAnswersViewProps) {
  return (
    <div className="animate-in fade-in duration-500">
      <Accordion type="multiple" defaultValue={["item-0"]} className="w-full space-y-4">
        {questions?.map((q, idx) => {
          const response = responses?.find((r) => r.questionId === q.id);
          return (
            <AccordionItem key={q.id} value={`item-${idx}`}>
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-3 w-full pr-4">
                  <div className="flex items-center gap-3 text-left">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10 text-primary font-black text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <p className="font-bold text-foreground">{q.questionText}</p>
                  </div>
                  <TTSButton text={q.questionText} size={16} className="shrink-0" />
                </div>
              </AccordionTrigger>
              <AccordionContent className="italic leading-relaxed text-foreground">
                "{response?.responseText || 'Không có câu trả lời.'}"
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
