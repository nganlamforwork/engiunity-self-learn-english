'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGenerateAllExampleResponses, useGenerateExampleResponses } from '@/hooks/features/use-speaking-sessions';
import { GradingMode, PartGrading } from '@/types/speaking-simulation';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { GenerateExampleResponseDialog } from './GenerateExampleResponseDialog';
import { GradingResultsView } from './GradingResultsView';
import { Part2SubmittedView } from './Part2SubmittedView';
import { SampleAnswersView } from './SampleAnswersView';
import { SimpleQuestionsAndAnswersView } from './SimpleQuestionsAndAnswersView';

interface PostGradingTabsProps {
  sessionId: string;
  partNumber: number;
  partDetails: any;
  grading: PartGrading;
  gradingMode: GradingMode;
}

export function PostGradingTabs({
  sessionId,
  partNumber,
  partDetails,
  grading,
  gradingMode,
}: PostGradingTabsProps) {
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const generateMutation = useGenerateExampleResponses();
  const generateAllMutation = useGenerateAllExampleResponses();

  const suggestionHistory = partDetails.suggestionHistory || [];
  const latestSet = suggestionHistory.length > 0 ? suggestionHistory[suggestionHistory.length - 1] : null;

  const handleGenerate = (values: any) => {
    if (values.scope === 'ALL') {
      generateAllMutation.mutate({
        sessionId,
        request: {
          mode: values.mode,
          targetBandIncrement: values.targetBandIncrement,
        },
      }, {
        onSuccess: () => setIsGenerateDialogOpen(false),
        onError: (error: any) => {
          const message = error.response?.data?.message || 'Có lỗi xảy ra khi tạo câu trả lời mẫu.';
          toast.error(message);
        }
      });
    } else {
      generateMutation.mutate({
        sessionId,
        partNumber,
        request: {
          mode: values.mode,
          targetBandIncrement: values.targetBandIncrement,
        },
      }, {
        onSuccess: () => setIsGenerateDialogOpen(false),
        onError: (error: any) => {
          const message = error.response?.data?.message || 'Có lỗi xảy ra khi tạo câu trả lời mẫu.';
          toast.error(message);
        }
      });
    }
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
          {partNumber === 2 ? (
            <Part2SubmittedView partDetails={partDetails} />
          ) : (
            <SimpleQuestionsAndAnswersView 
              questions={partDetails.questions} 
              responses={partDetails.currentResponses} 
            />
          )}
        </TabsContent>

        <TabsContent value="samples">
          {generateMutation.isPending || generateAllMutation.isPending ? (
            <LoadingBlock 
              title={generateAllMutation.isPending ? "Đang tạo toàn bộ câu trả lời mẫu..." : "Đang tạo câu trả lời mẫu..."} 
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
              iconClassName="bg-primary-subtle text-primary h-16 w-16"
            />
          )}
        </TabsContent>
      </Tabs>

      <GenerateExampleResponseDialog 
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
        onGenerate={handleGenerate}
        currentBand={grading.overallBand}
        isLoading={generateMutation.isPending || generateAllMutation.isPending}
        gradingMode={gradingMode}
        defaultScope="PART"
      />
    </>
  );
}
