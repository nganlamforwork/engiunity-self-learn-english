'use client';

import { Card } from '@/components/ui/card';
import { PenLine, StickyNote } from 'lucide-react';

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
      <div className="space-y-6 animate-in fade-in duration-500">
        {/* Cue Card Recap */}
        <Card className="border-primary/20 bg-primary/5 p-6 rounded-2xl">
          <h3 className="mb-3 font-bold text-primary flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">?</span>
            Cue Card Topic
          </h3>
          <p className="mb-4 text-base leading-relaxed">{partDetails.cueCard?.instructions}</p>
          <div className="space-y-2">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">You should say:</p>
            <ul className="space-y-1.5 pl-5">
              {partDetails.cueCard?.bulletPoints.map((bullet: string, idx: number) => (
                <li key={idx} className="list-disc text-sm text-foreground/80">{bullet}</li>
              ))}
            </ul>
          </div>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Preparation Notes */}
          <Card className="lg:col-span-1 border-amber-500/20 bg-amber-500/5 p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
              <StickyNote className="h-5 w-5 text-amber-600" />
              <h3 className="font-bold text-amber-700 uppercase tracking-wider text-xs">Ghi chú chuẩn bị</h3>
            </div>
            <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-amber-900/80 dark:text-amber-100/70 italic">
              {partDetails.currentResponses?.[0]?.preparationNotes || 'Không có ghi chú.'}
            </div>
          </Card>

          {/* Main Response */}
          <Card className="lg:col-span-2 border-primary/20 p-8 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 mb-6 border-b pb-4">
              <PenLine className="h-5 w-5 text-primary" />
              <h3 className="font-bold text-foreground uppercase tracking-wider text-xs">Đáp án của bạn</h3>
            </div>
            <p className="text-xl md:text-2xl font-serif leading-relaxed italic text-foreground/90">
              "{partDetails.currentResponses?.[0]?.responseText}"
            </p>
          </Card>
        </div>
      </div>
    );
  }

  // Parts 1 & 3
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid gap-4">
        {partDetails.questions?.map((q: any, idx: number) => {
          const response = partDetails.currentResponses?.find((r: any) => r.questionId === q.id);
          return (
            <Card key={q.id} className="overflow-hidden border-border bg-card shadow-sm hover:shadow-md transition-shadow rounded-2xl">
              <div className="p-5 border-b bg-muted/30">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-primary/10 text-primary font-black text-sm">
                    {idx + 1}
                  </span>
                  <p className="text-base font-bold text-foreground">{q.questionText}</p>
                </div>
              </div>
              <div className="p-6 bg-card">
                <div className="flex items-start gap-3">
                  <PenLine className="h-5 w-5 text-muted-foreground/40 shrink-0 mt-1" />
                  <p className="text-lg italic leading-relaxed text-foreground/80">
                    "{response?.responseText || 'Không có câu trả lời.'}"
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
