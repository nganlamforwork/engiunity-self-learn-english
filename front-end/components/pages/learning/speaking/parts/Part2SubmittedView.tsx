'use client';

import { Card } from "@/components/ui/card";
import { TTSButton } from "@/components/ui/tts-button";
import { HelpCircle, PenLine, StickyNote } from 'lucide-react';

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
