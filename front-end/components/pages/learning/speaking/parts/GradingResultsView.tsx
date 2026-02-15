'use client';

import { Badge } from '@/components/ui/badge';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { CEFR_MILESTONES, CircularProgress } from '@/components/ui/cefr-circular-progress';
import { CEFRLinearProgress } from '@/components/ui/cefr-linear-progress';
import { getIELTSBandInfo } from '@/lib/constants/ielts-mapping';
import { cn } from '@/lib/utils';
import { PartGrading } from '@/types/speaking-simulation';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface GradingResultsViewProps {
  grading: PartGrading;
}

export function GradingResultsView({
  grading,
}: GradingResultsViewProps) {
  const bandInfo = getIELTSBandInfo(grading.overallBand);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Overall Band Score card - Pure Metrics */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm relative overflow-hidden w-fit mx-auto flex flex-col items-center justify-center gap-4">
        {/* Top: Circular Progress */}
        <div className="flex flex-col items-center">
          <p className="mb-4 text-sm font-bold text-muted-foreground ">Overall Band</p>
          <CircularProgress 
            value={grading.overallBand} 
            max={9} 
            size="xl" 
            milestones={CEFR_MILESTONES}
          >
            <div className={cn("text-5xl font-bold", bandInfo.colorClass)}>
              {grading.overallBand.toFixed(1)}
            </div>
          </CircularProgress>
        </div>
        {/* Bottom: Metadata */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <CEFRBadge level={bandInfo.cefr} mode="full" size="md" />
          <Badge variant="info" mode="subtle" size="md">
            {bandInfo.labelEn} • {bandInfo.labelVi}
          </Badge>
        </div>
        <p className="text-sm md:text-base text-balance text-muted-foreground leading-relaxed italic text-center max-w-lg">
          "{bandInfo.descriptionVi}"
        </p>
      </div>

      {/* General Feedback section - Below Card, Above Accordion */}
      {grading.generalFeedback && (
      <div className="space-y-4">
        <h3 className="font-bold text-xl px-1 text-primary">General Feedback</h3>
        <p className="text-foreground text-sm md:text-base leading-relaxed">{grading.generalFeedback}</p>
      </div>
      )}

      {/* Vietnamese Detection Warning */}
      {grading.vietnameseDetection && grading.vietnameseDetection.vietnameseWordCount > 0 && (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-5">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-destructive text-lg">Mixed Language Detected</p>
              <p className="mt-1 text-muted-foreground">
                {grading.vietnameseDetection.feedback}
              </p>
              <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-destructive/20 text-destructive text-xs font-bold uppercase">
                Penalty: -{grading.vietnameseDetection.penaltyApplied.toFixed(1)} band score
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Criteria Breakdown with Accordion */}
      <div className="space-y-4">
        <h3 className="font-bold text-xl px-1 text-primary">Criteria Breakdown</h3>
        <Accordion type="single" collapsible className="w-full">
          <CriterionAccordionItem 
            value="fluency"
            title="Fluency & Coherence"
            score={grading.criteria.fluencyCoherence.score}
            feedback={grading.criteria.fluencyCoherence.feedback}
            strengths={grading.criteria.fluencyCoherence.strengths}
            improvements={grading.criteria.fluencyCoherence.improvements}
          />

          <CriterionAccordionItem 
            value="lexical"
            title="Lexical Resource"
            score={grading.criteria.lexicalResource.score}
            feedback={grading.criteria.lexicalResource.feedback}
            strengths={grading.criteria.lexicalResource.strengths}
            improvements={grading.criteria.lexicalResource.improvements}
          />

          <CriterionAccordionItem 
            value="grammar"
            title="Grammatical Range & Accuracy"
            score={grading.criteria.grammar.score}
            feedback={grading.criteria.grammar.feedback}
            strengths={grading.criteria.grammar.strengths}
            improvements={grading.criteria.grammar.improvements}
          />
        </Accordion>
      </div>
    </div>
  );
}

interface CriterionAccordionItemProps {
  value: string;
  title: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

function CriterionAccordionItem({ value, title, score, feedback, strengths, improvements }: CriterionAccordionItemProps) {
  const info = getIELTSBandInfo(score);
  
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>
        <div className="flex items-center justify-between w-full pr-4 gap-4">
          <div className="flex flex-col items-start gap-2 min-w-0 flex-1">
            <span className="font-bold text-base text-card-foreground truncate w-full text-left">{title}</span>
            <div className="flex items-center gap-2">
              <CEFRBadge level={info.cefr} mode="full" size="md" />
              <span className="text-sm text-muted-foreground font-bold truncate">{info.labelEn}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block w-24 md:w-32 lg:w-40">
              <CEFRLinearProgress value={score} max={9} milestones={CEFR_MILESTONES} />
            </div>
            <div className={`text-2xl font-bold ${info.colorClass} w-10 text-right`}>
              {score.toFixed(1)}
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-6">
        <div className="space-y-4 pt-1">
          <div className="sm:hidden mb-4">
            <CEFRLinearProgress value={score} max={9} milestones={CEFR_MILESTONES} />
          </div>
          <p className="text-muted-foreground leading-relaxed italic text-sm">"{feedback}"</p>
          
          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            {strengths.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-bold text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Điểm mạnh
                </p>
                <ul className="space-y-1.5 pl-1">
                  {strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm text-foreground leading-snug flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {improvements.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-bold text-primary">
                  <TrendingUp className="h-3.5 w-3.5" /> Cần cải thiện
                </p>
                <ul className="space-y-1.5 pl-1">
                  {improvements.map((improvement, idx) => (
                    <li key={idx} className="text-sm text-foreground/80 leading-snug flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
                      {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
