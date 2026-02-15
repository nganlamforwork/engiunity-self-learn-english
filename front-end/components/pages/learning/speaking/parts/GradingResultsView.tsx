'use client';

import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PartGrading } from '@/types/speaking-simulation';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

interface GradingResultsViewProps {
  grading: PartGrading;
}

export function GradingResultsView({
  grading,
}: GradingResultsViewProps) {
  const getBandColor = (band: number) => {
    if (band >= 7) return 'text-emerald-600 dark:text-emerald-500';
    if (band >= 5.5) return 'text-yellow-600 dark:text-yellow-500';
    return 'text-destructive';
  };

  const getBandLabel = (band: number) => {
    if (band >= 7) return 'Good';
    if (band >= 5.5) return 'Competent';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Overall Band Score */}
      <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
        <p className="mb-2 text-sm font-medium text-muted-foreground uppercase tracking-widest">Overall Band Score</p>
        <div className={`text-6xl font-black ${getBandColor(grading.overallBand)}`}>
          {grading.overallBand.toFixed(1)}
        </div>
        <Badge variant="secondary" className="mt-4 px-4 py-1 text-xs font-bold uppercase">
          {getBandLabel(grading.overallBand)}
        </Badge>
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

      {/* Criteria Breakdown */}
      <div className="space-y-4">
        <h3 className="font-bold text-xl px-1">Criteria Breakdown</h3>
        <div className="grid gap-4 md:grid-cols-1">
          {/* Fluency & Coherence */}
          <CriterionCard 
            title="Fluency & Coherence"
            score={grading.criteria.fluencyCoherence.score}
            feedback={grading.criteria.fluencyCoherence.feedback}
            strengths={grading.criteria.fluencyCoherence.strengths}
            improvements={grading.criteria.fluencyCoherence.improvements}
            getBandColor={getBandColor}
          />

          {/* Lexical Resource */}
          <CriterionCard 
            title="Lexical Resource"
            score={grading.criteria.lexicalResource.score}
            feedback={grading.criteria.lexicalResource.feedback}
            strengths={grading.criteria.lexicalResource.strengths}
            improvements={grading.criteria.lexicalResource.improvements}
            getBandColor={getBandColor}
          />

          {/* Grammar */}
          <CriterionCard 
            title="Grammatical Range & Accuracy"
            score={grading.criteria.grammar.score}
            feedback={grading.criteria.grammar.feedback}
            strengths={grading.criteria.grammar.strengths}
            improvements={grading.criteria.grammar.improvements}
            getBandColor={getBandColor}
          />
        </div>
      </div>

      {/* General Feedback */}
      {grading.generalFeedback && (
        <div className="rounded-xl border bg-muted/30 p-6 shadow-inner">
          <h4 className="mb-3 font-bold text-lg">General Feedback</h4>
          <p className="text-muted-foreground leading-relaxed">{grading.generalFeedback}</p>
        </div>
      )}
    </div>
  );
}

interface CriterionCardProps {
  title: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  getBandColor: (score: number) => string;
}

function CriterionCard({ title, score, feedback, strengths, improvements, getBandColor }: CriterionCardProps) {
  return (
    <div className="space-y-4 rounded-xl border p-6 bg-card shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-lg">{title}</h4>
        <div className={`text-2xl font-black ${getBandColor(score)}`}>
          {score.toFixed(1)}
        </div>
      </div>
      <Progress value={(score / 9) * 100} className="h-2" />
      <p className="text-muted-foreground leading-relaxed italic">"{feedback}"</p>
      
      <div className="grid sm:grid-cols-2 gap-6 pt-2">
        {strengths.length > 0 && (
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">
              <CheckCircle2 className="h-4 w-4" /> Điểm mạnh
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
            <p className="flex items-center gap-2 text-sm font-black text-primary uppercase tracking-tighter">
              <TrendingUp className="h-4 w-4" /> Cần cải thiện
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
  );
}
