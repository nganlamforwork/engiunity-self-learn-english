'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGenerateExampleResponses } from '@/hooks/features/use-speaking-sessions';
import { PartGrading } from '@/types/speaking-simulation';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { GenerateExampleResponseDialog } from './GenerateExampleResponseDialog';
import { GradingResultsView } from './GradingResultsView';
import { SampleAnswersView } from './SampleAnswersView';
import { SubmittedAnswersView } from './SubmittedAnswersView';

interface PostGradingTabsProps {
  sessionId: string;
  partNumber: number;
  partDetails: any;
  grading: PartGrading;
}

export function PostGradingTabs({
  sessionId,
  partNumber,
  partDetails,
  grading,
}: PostGradingTabsProps) {
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const generateMutation = useGenerateExampleResponses();

  const suggestionHistory = partDetails.suggestionHistory || [];
  const latestSet = suggestionHistory.length > 0 ? suggestionHistory[suggestionHistory.length - 1] : null;

  const handleGenerate = (values: any) => {
    generateMutation.mutate({
      sessionId,
      partNumber,
      request: {
        mode: values.mode,
        targetBandIncrement: values.targetBandIncrement,
      },
    }, {
      onSuccess: () => setIsGenerateDialogOpen(false),
    });
  };

  return (
    <>
      <Tabs defaultValue="results" className="w-full">
        <div className="flex justify-center">
          <TabsList>
            <TabsTrigger value="results">
              Kết quả
            </TabsTrigger>
            <TabsTrigger value="answers">
              Câu trả lời bạn đã nộp
            </TabsTrigger>
            <TabsTrigger 
              value="samples" 
              startIcon={<Sparkles className="h-3.5 w-3.5 fill-current text-primary" />}
            >
              Câu trả lời mẫu
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="results">
          <GradingResultsView grading={grading} />
        </TabsContent>

        <TabsContent value="answers">
          <SubmittedAnswersView partNumber={partNumber} partDetails={partDetails} />
        </TabsContent>

        <TabsContent value="samples">
          {generateMutation.isPending ? (
            <LoadingBlock 
              title="Đang tạo câu trả lời mẫu..." 
              description="AI đang biên soạn các câu trả lời tham khảo giúp bạn mở rộng ý tưởng."
            />
          ) : suggestionHistory.length > 0 ? (
            <SampleAnswersView 
              partNumber={partNumber} 
              partDetails={partDetails} 
              suggestionHistory={suggestionHistory}
              onReGenerate={() => setIsGenerateDialogOpen(true)}
            />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="Chưa có câu trả lời mẫu"
              description="Tham khảo cách AI phát triển ý tưởng hoặc triển khai theo hướng khác để cải thiện câu trả lời của chính bạn."
              actionLabel="Tạo câu trả lời mẫu ngay"
              onAction={() => setIsGenerateDialogOpen(true)}
              className="py-12"
              variant="default"
              iconClassName="bg-primary/10 text-primary h-16 w-16"
            />
          )}
        </TabsContent>
      </Tabs>

      <GenerateExampleResponseDialog 
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
        onGenerate={handleGenerate}
        currentBand={grading.overallBand}
        isLoading={generateMutation.isPending}
      />
    </>
  );
}
