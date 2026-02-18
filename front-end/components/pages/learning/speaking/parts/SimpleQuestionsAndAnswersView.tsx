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
    explanation?: string[]; // Optional AI feedback/explanation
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
          // Try matching by ID first, fallback to index
          const response = responses?.find((r) => r.questionId === q.id) || responses?.[idx];
          return (
            <AccordionItem key={q.id} value={`item-${idx}`}>
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-3 w-full pr-4">
                  <div className="flex items-center gap-3 text-left">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary-subtle text-primary font-black text-sm shrink-0">
                      {idx + 1}
                    </span>
                    <p className="font-bold text-foreground">{q.questionText}</p>
                  </div>
                  <TTSButton text={q.questionText} size={16} className="shrink-0" />
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <p className="italic leading-relaxed text-sm text-foreground">
                    "{response?.responseText || 'Không có câu trả lời.'}"
                </p>

                {response?.explanation && response.explanation.length > 0 && (
                    <div className="flex flex-col gap-2 p-4 border rounded-xl bg-info-subtle border-info">
                        <p className="font-bold text-info text-sm">Gợi ý cải thiện từ AI</p>
                        <ul className="space-y-1 list-disc list-outside ml-3">
                            {response.explanation.map((item, i) => (
                                <li key={i} className="text-sm leading-relaxed italic">
                                    {item}
                                </li>
                            ))}
                        </ul>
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
