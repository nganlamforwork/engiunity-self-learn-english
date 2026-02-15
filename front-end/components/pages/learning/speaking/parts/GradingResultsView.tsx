'use client';

import { Badge } from '@/components/ui/badge';
import { CEFRBadge } from '@/components/ui/cefr-badge';
import { CEFR_MILESTONES, CircularProgress } from '@/components/ui/cefr-circular-progress';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
      {/* Overall Band Score - Refactored Layout with Circular Progress */}
      <div className="rounded-2xl border bg-card p-5 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/20" />
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-14 pl-2">
          {/* Column 1: Score & Circular Progress */}
          <div className="flex flex-col items-center shrink-0 min-w-[220px]">
            <p className="mb-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Overall Band</p>
            <CircularProgress 
              value={grading.overallBand} 
              max={9} 
              size="xl" 
              milestones={CEFR_MILESTONES}
            >
              <div className={cn("text-5xl font-black", bandInfo.colorClass)}>
                {grading.overallBand.toFixed(1)}
              </div>
            </CircularProgress>
          </div>

          <Separator orientation="vertical" className="hidden md:block h-20" />

          {/* Column 2: Metadata */}
          <div className="flex-1 space-y-3 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <CEFRBadge level={bandInfo.cefr} mode="full" size="md" className="h-6" />
              <Badge variant="secondary" className="px-3 py-0.5 text-[10px] font-black uppercase bg-primary/5 text-primary border-primary/10">
                {bandInfo.labelEn} • {bandInfo.labelVi}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed italic max-w-2xl">
              "{bandInfo.descriptionVi}"
            </p>
          </div>
        </div>
      </div>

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
              <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-destructive/20 text-destructive text-xs font-black uppercase">
                Penalty: -{grading.vietnameseDetection.penaltyApplied.toFixed(1)} band score
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Criteria Breakdown with Accordion */}
      <div className="space-y-4">
        <h3 className="font-bold text-xl px-1">Criteria Breakdown</h3>
        <Accordion type="single" collapsible className="w-full space-y-3">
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

      {/* General Feedback */}
      {grading.generalFeedback && (
        <div className="rounded-xl border bg-muted/30 p-6 shadow-inner">
          <h4 className="mb-3 font-bold text-lg text-foreground/80">General Feedback</h4>
          <p className="text-muted-foreground leading-relaxed italic">"{grading.generalFeedback}"</p>
        </div>
      )}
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
    <AccordionItem value={value} className="border rounded-xl bg-card overflow-hidden shadow-sm px-4">
      <AccordionTrigger className="hover:no-underline py-4">
        <div className="flex items-center justify-between w-full pr-4 gap-4">
          <div className="flex flex-col items-start gap-1 min-w-0 flex-1">
            <span className="font-bold text-base text-card-foreground truncate w-full text-left">{title}</span>
            <div className="flex items-center gap-2">
              <CEFRBadge level={info.cefr} mode="full" size="sm" className="h-4 py-0" />
              <span className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider truncate">{info.labelEn}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:gap-6 shrink-0">
            <div className="hidden sm:block w-24 md:w-32 lg:w-40">
              <Progress value={(score / 9) * 100} className="h-1.5" />
            </div>
            <div className={`text-2xl font-black ${info.colorClass} w-10 text-right`}>
              {score.toFixed(1)}
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-6">
        <div className="space-y-4 pt-1">
          <div className="sm:hidden mb-4">
            <Progress value={(score / 9) * 100} className="h-1.5" />
          </div>
          <p className="text-muted-foreground leading-relaxed italic text-sm">"{feedback}"</p>
          
          <div className="grid sm:grid-cols-2 gap-6 pt-2">
            {strengths.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-[11px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Điểm mạnh
                </p>
                <ul className="space-y-1.5 pl-1">
                  {strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm text-foreground/80 leading-snug flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {improvements.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-[11px] font-black text-primary uppercase tracking-widest">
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
