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
    <Tabs defaultValue="results" className="w-full">
      <div className="flex justify-center">
        <TabsList>
          <TabsTrigger value="results">
            Kết quả
          </TabsTrigger>
          <TabsTrigger value="answers">
            Câu trả lời bạn đã nộp
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="results">
        <GradingResultsView grading={grading} />
      </TabsContent>

      <TabsContent value="answers">
        <SubmittedAnswersView partNumber={partNumber} partDetails={partDetails} />
      </TabsContent>
    </Tabs>
  );
}
