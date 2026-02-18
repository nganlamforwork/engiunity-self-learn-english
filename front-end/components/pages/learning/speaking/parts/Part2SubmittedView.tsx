'use client';

import { Card } from "@/components/ui/card";
import { TTSButton } from "@/components/ui/tts-button";
import { HelpCircle, PenLine } from 'lucide-react';
import { Part2ResponseView } from "./Part2ResponseView";

interface Part2SubmittedViewProps {
  partDetails: {
    cueCard?: {
      instructions?: string;
      bulletPoints: string[];
    };
    mainResponse?: string;
    preparationNotes?: string;
  };
}

export function Part2SubmittedView({ partDetails }: Part2SubmittedViewProps) {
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

      {/* Response & Notes - Using shared component */}
      <Part2ResponseView 
        title="Your Response"
        icon={PenLine}
        content={partDetails.mainResponse || "Không có câu trả lời."}
        preparationNotes={partDetails.preparationNotes}
        showTTS={true}
      />
    </div>
  );
}
