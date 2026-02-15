'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PartGrading } from '@/types/speaking-simulation';
import { GradingResultsView } from './GradingResultsView';
import { SubmittedAnswersView } from './SubmittedAnswersView';

interface PostGradingTabsProps {
  partNumber: number;
  partDetails: any;
  grading: PartGrading;
}

export function PostGradingTabs({
  partNumber,
  partDetails,
  grading,
}: PostGradingTabsProps) {
  return (
    <Tabs defaultValue="results" className="w-full space-y-6">
      <div className="flex justify-center">
        <TabsList className="grid w-full max-w-md grid-cols-2 rounded-xl h-12 p-1 bg-muted/50 border shadow-sm">
          <TabsTrigger value="results" className="rounded-lg font-bold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all">
            Kết quả
          </TabsTrigger>
          <TabsTrigger value="answers" className="rounded-lg font-bold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all">
            Câu trả lời đã nộp
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="results" className="mt-0 outline-none">
        <GradingResultsView grading={grading} />
      </TabsContent>

      <TabsContent value="answers" className="mt-0 outline-none">
        <SubmittedAnswersView partNumber={partNumber} partDetails={partDetails} />
      </TabsContent>
    </Tabs>
  );
}
