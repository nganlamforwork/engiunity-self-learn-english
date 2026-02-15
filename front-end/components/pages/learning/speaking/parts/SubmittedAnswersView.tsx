'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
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
        {/* Cue Card Recap - Standalone */}
        <Card className="p-6">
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

        {/* Response & Notes - Standalone */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <PenLine className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">Your Response</span>
          </div>
          
          <div className="space-y-4">
            {/* Main Response */}
            <p className="leading-relaxed italic text-foreground">
              "{partDetails.mainResponse || 'Không có câu trả lời.'}"
            </p>

            {/* Preparation Notes */}
            <Card className="p-4 border-warning/20 bg-warning/5">
              <div className="flex items-center gap-2 mb-3">
                <StickyNote className="h-4 w-4 text-warning" />
                <h4 className="font-bold text-warning text-xs">Preparation Notes</h4>
              </div>
              <div className="text-sm leading-relaxed text-warning italic">
                {partDetails.preparationNotes || 'No notes taken.'}
              </div>
            </Card>
          </div>
        </Card>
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
