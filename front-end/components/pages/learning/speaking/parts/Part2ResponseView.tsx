'use client';

import { Card } from "@/components/ui/card";
import { TTSButton } from "@/components/ui/tts-button";
import { LucideIcon, PenLine, StickyNote } from "lucide-react";

interface Part2ResponseViewProps {
  title: string;
  icon?: LucideIcon;
  content: string;
  preparationNotes?: string;
  explanation?: string[];
  showTTS?: boolean;
}

export function Part2ResponseView({
  title,
  icon: Icon = PenLine,
  content,
  preparationNotes,
  explanation,
  showTTS = false,
}: Part2ResponseViewProps) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <span className="font-bold text-foreground">{title}</span>
        {showTTS && <TTSButton text={content} size={16} />}
      </div>

      <div className="space-y-4">
        {/* Main Response */}
        <div className="bg-muted p-4 rounded-xl">
           <p className="leading-relaxed italic text-foreground text-sm">
             {content || 'Không có nội dung.'}
           </p>
        </div>

        {/* Preparation Notes (User Mode) */}
        {preparationNotes !== undefined && (
          <div className="p-4 border rounded-xl border-warning bg-warning-subtle">
            <div className="flex items-center gap-2 mb-2">
              <StickyNote className="h-4 w-4 text-warning" />
              <h4 className="font-bold text-warning text-sm">Preparation Notes</h4>
            </div>
            <div className="text-sm text-warning italic">
              {preparationNotes || 'Bạn chưa ghi note.'}
            </div>
          </div>
        )}

        {/* AI Explanation (Suggested Mode) */}
        {explanation && explanation.length > 0 && (
          <div className="flex flex-col gap-2 p-4 border rounded-xl bg-info-subtle border-info">
            <p className="font-bold text-info text-sm">Gợi ý cải thiện từ AI</p>
            <ul className="space-y-1 list-disc list-outside ml-3">
              {explanation.map((item, i) => (
                <li key={i} className="text-sm leading-relaxed italic">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
