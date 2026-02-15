'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TTSButton } from "@/components/ui/tts-button";
import { HelpCircle, PenLine, StickyNote } from 'lucide-react';

interface SubmittedAnswersViewProps {
  partNumber: number;
  partDetails: any; // Using any for now to handle multiple part types flexiblity
}

export function SubmittedAnswersView({
  partNumber,
  partDetails,
}: SubmittedAnswersViewProps) {
  if (partNumber === 2) {
    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        <Accordion type="multiple" defaultValue={["cue-card", "response"]} className="w-full space-y-4">
          {/* Cue Card Recap */}
          <AccordionItem value="cue-card">
            <AccordionTrigger>
              <div className="flex items-center gap-2 w-full pr-4">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  <span className="font-bold text-foreground">Cue Card Topic</span>
                </div>
                <TTSButton text={partDetails.cueCard?.instructions || ''} size={16} />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-1">
                <p className="text-base leading-relaxed text-foreground">{partDetails.cueCard?.instructions}</p>
                <div className="space-y-2 bg-primary p-4 rounded-xl border border-primary">
                  <p className="text-xs font-medium text-muted-foreground italic">You should say:</p>
                  <ul className="space-y-1.5 pl-5">
                    {partDetails.cueCard?.bulletPoints.map((bullet: string, idx: number) => (
                      <li key={idx} className="list-disc text-sm text-foreground">{bullet}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Response & Notes */}
          <AccordionItem value="response">
            <AccordionTrigger>
              <div className="flex items-center gap-2">
                <PenLine className="h-5 w-5 text-primary" />
                <span className="font-bold text-foreground">Your Response</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-6 pt-1">
                {/* Main Response */}
                <p className="text-xl md:text-2xl leading-relaxed italic text-foreground">
                  "{partDetails.currentResponses?.[0]?.responseText || 'Không có câu trả lời.'}"
                </p>

                {/* Preparation Notes */}
                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <StickyNote className="h-4 w-4 text-amber-600" />
                    <h4 className="font-bold text-amber-700 uppercase tracking-wider text-xs">Preparation Notes</h4>
                  </div>
                  <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-warning italic bg-warning/5 p-4 rounded-xl border border-warning/10">
                    {partDetails.currentResponses?.[0]?.preparationNotes || 'No notes taken.'}
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    );
  }

  // Parts 1 & 3
  return (
    <div className="animate-in fade-in duration-500">
      <Accordion type="multiple" defaultValue={["item-0"]} className="w-full space-y-4">
        {partDetails.questions?.map((q: any, idx: number) => {
          const response = partDetails.currentResponses?.find((r: any) => r.questionId === q.id);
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
