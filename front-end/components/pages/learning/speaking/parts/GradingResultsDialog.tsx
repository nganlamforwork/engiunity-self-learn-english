'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { PartGrading } from '@/types/speaking-simulation';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

interface GradingResultsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  grading: PartGrading;
  onContinue: () => void;
}

export function GradingResultsDialog({
  open,
  onOpenChange,
  grading,
  onContinue,
}: GradingResultsDialogProps) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Part {grading.partNumber} Grading Results</DialogTitle>
          <DialogDescription>
            Your performance has been evaluated based on IELTS Speaking criteria.
          </DialogDescription>
        </DialogHeader>

        {/* Overall Band Score */}
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="mb-2 text-sm text-muted-foreground">Overall Band Score</p>
          <div className={`text-5xl font-bold ${getBandColor(grading.overallBand)}`}>
            {grading.overallBand.toFixed(1)}
          </div>
          <Badge variant="outline" className="mt-2">
            {getBandLabel(grading.overallBand)}
          </Badge>
        </div>

        {/* Vietnamese Detection Warning */}
        {grading.vietnameseDetection && grading.vietnameseDetection.vietnameseWordCount > 0 && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div className="flex-1">
                <p className="font-semibold text-destructive">Mixed Language Detected</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {grading.vietnameseDetection.feedback}
                </p>
                <p className="mt-2 text-sm">
                  <span className="font-medium">Penalty Applied:</span>{' '}
                  <span className="text-destructive">
                    -{grading.vietnameseDetection.penaltyApplied.toFixed(1)} band score
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Criteria Breakdown */}
        <div className="space-y-4">
          <h3 className="font-semibold">Criteria Breakdown</h3>

          {/* Fluency & Coherence */}
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Fluency & Coherence</h4>
              <span className={`text-xl font-bold ${getBandColor(grading.criteria.fluencyCoherence.score)}`}>
                {grading.criteria.fluencyCoherence.score.toFixed(1)}
              </span>
            </div>
            <Progress value={(grading.criteria.fluencyCoherence.score / 9) * 100} className="h-2" />
            <p className="text-sm text-muted-foreground">{grading.criteria.fluencyCoherence.feedback}</p>
            
            {grading.criteria.fluencyCoherence.strengths.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Strengths
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.fluencyCoherence.strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm list-disc">{strength}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {grading.criteria.fluencyCoherence.improvements.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
                  <TrendingUp className="h-4 w-4" /> Areas for Improvement
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.fluencyCoherence.improvements.map((improvement, idx) => (
                    <li key={idx} className="text-sm list-disc">{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Lexical Resource */}
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Lexical Resource</h4>
              <span className={`text-xl font-bold ${getBandColor(grading.criteria.lexicalResource.score)}`}>
                {grading.criteria.lexicalResource.score.toFixed(1)}
              </span>
            </div>
            <Progress value={(grading.criteria.lexicalResource.score / 9) * 100} className="h-2" />
            <p className="text-sm text-muted-foreground">{grading.criteria.lexicalResource.feedback}</p>
            
            {grading.criteria.lexicalResource.strengths.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Strengths
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.lexicalResource.strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm list-disc">{strength}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {grading.criteria.lexicalResource.improvements.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
                  <TrendingUp className="h-4 w-4" /> Areas for Improvement
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.lexicalResource.improvements.map((improvement, idx) => (
                    <li key={idx} className="text-sm list-disc">{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Grammar */}
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Grammatical Range & Accuracy</h4>
              <span className={`text-xl font-bold ${getBandColor(grading.criteria.grammar.score)}`}>
                {grading.criteria.grammar.score.toFixed(1)}
              </span>
            </div>
            <Progress value={(grading.criteria.grammar.score / 9) * 100} className="h-2" />
            <p className="text-sm text-muted-foreground">{grading.criteria.grammar.feedback}</p>
            
            {grading.criteria.grammar.strengths.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Strengths
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.grammar.strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm list-disc">{strength}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {grading.criteria.grammar.improvements.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
                  <TrendingUp className="h-4 w-4" /> Areas for Improvement
                </p>
                <ul className="space-y-1 pl-6">
                  {grading.criteria.grammar.improvements.map((improvement, idx) => (
                    <li key={idx} className="text-sm list-disc">{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* General Feedback */}
        {grading.generalFeedback && (
          <div className="rounded-lg border bg-muted/50 p-4">
            <h4 className="mb-2 font-medium">General Feedback</h4>
            <p className="text-sm text-muted-foreground">{grading.generalFeedback}</p>
          </div>
        )}

        <DialogFooter>
          <Button onClick={onContinue} className="w-full sm:w-auto">
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
