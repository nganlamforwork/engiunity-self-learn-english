"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { formatFullDateTime } from "@/lib/date-utils";
import { WritingExampleResponse } from "@/types/writing";
import { Info, Sparkles, TrendingUp } from "lucide-react";

interface WritingExampleResponseListProps {
  responses: WritingExampleResponse[] | null | undefined;
}

export function WritingExampleResponseList({ responses }: WritingExampleResponseListProps) {
  if (!responses || responses.length === 0) {
    return null;
  }

  // Sort responses by generatedAt descending
  const sortedResponses = [...responses].sort((a, b) => b.generatedAt - a.generatedAt);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary">
        <Sparkles size={18} className="fill-primary" />
        <h3 className="text-xl font-bold">Câu trả lời mẫu từ AI</h3>
      </div>

      <Accordion type="multiple" defaultValue={["sample-0"]} className="w-full space-y-4 border-none">
        {sortedResponses.map((response, index) => (
          <AccordionItem
            key={`${response.generatedAt}-${index}`}
            value={`sample-${index}`}
            className="border rounded-2xl bg-card overflow-hidden"
          >
            <AccordionTrigger className="px-6">
              <div className="flex flex-1 items-center justify-between text-left pr-4">
                <div className="flex items-center gap-2">
                    <Badge 
                        variant={response.mode === "REFINE" ? "success" : "info"}
                        mode="subtle"
                        size="md"
                    >
                        {response.mode === "REFINE" ? "Cải thiện" : "Tạo mới"}
                    </Badge>
                    <div className="flex flex-col gap-2">
                        <div className="text-lg font-bold text-foreground leading-none">
                        Bài mẫu Band {response.targetBand.toFixed(1)}
                        </div>
                        <div className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                        {formatFullDateTime(response.generatedAt)}
                        <span className="text-muted-foreground">•</span>
                        <span>
                            {response.content.trim().split(/\s+/).length} từ
                        </span>
                        </div>
                    </div>
                </div>
                
                {response.targetBandIncrement && (
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-subtle border border-success text-success">
                    <TrendingUp size={14} className="font-bold" />
                    <span className="text-sm">+ {response.targetBandIncrement.toFixed(1)}</span>
                  </div>
                )}
              </div>
            </AccordionTrigger>
            <AccordionContent className="p-6 space-y-6 border-t">
                <div className="text-base leading-relaxed whitespace-pre-wrap text-foreground italic text-justify">
                  {response.content}
                </div>

                {response.explanations && response.explanations.length > 0 && (
                  <div className="space-y-4 bg-primary-subtle p-4 rounded-xl">
                    <div className="flex items-center gap-2 text-primary">
                      <Info size={16} />
                      <span className="text-md font-bold">Phân tích & Giải thích</span>
                    </div>
                    
                    <ul className="flex flex-col gap-2 pl-4 list-disc">
                      {response.explanations.map((explanation, expIndex) => (
                        <li 
                          key={expIndex}
                          className="text-sm leading-relaxed marker:text-primary"
                        >
                          {explanation}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
