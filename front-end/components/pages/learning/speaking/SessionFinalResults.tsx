import { GradingResultsView } from '@/components/pages/learning/speaking/parts/GradingResultsView';
import { PartNavigationHeader } from '@/components/pages/learning/speaking/parts/PartNavigationHeader';
import { SubmittedAnswersView } from '@/components/pages/learning/speaking/parts/SubmittedAnswersView';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CEFR_MILESTONES } from '@/components/ui/cefr-circular-progress';
import { CEFRLinearProgress } from '@/components/ui/cefr-linear-progress';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingBlock } from '@/components/ui/loading-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useGenerateAllExampleResponses,
  useSimulationSession
} from '@/hooks/features/use-speaking-sessions';
import { getIELTSBandInfo } from '@/lib/constants/ielts-mapping';
import { cn } from '@/lib/utils';
import { GradingMode, PartStatus } from '@/types/speaking-simulation';
import { Award, Info, Plus, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { GenerateExampleResponseDialog } from './parts/GenerateExampleResponseDialog';
import { SampleAnswersView } from './parts/SampleAnswersView';

interface SessionFinalResultsProps {
  sessionId: string;
}

export function SessionFinalResults({ sessionId }: SessionFinalResultsProps) {
  const router = useRouter();
  const { data: session, isLoading } = useSimulationSession(sessionId);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const generateAllMutation = useGenerateAllExampleResponses();

  if (isLoading || !session) {
    return <LoadingBlock title="Đang tải kết quả..." />;
  }

  const handleGenerateAll = (values: any) => {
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
  };

  // Check if any part has suggestions
  // Check if any part has suggestions
  const hasAnySuggestions = [
    session.fullContent?.part1?.suggestionHistory,
    session.fullContent?.part2?.suggestionHistory,
    session.fullContent?.part3?.suggestionHistory,
  ].some(sets => sets && sets.length > 0);

  // Answers available parts
  const isPart1AnswerAvailable = session.part1Status !== PartStatus.BYPASSED;
  const isPart2AnswerAvailable = session.part2Status !== PartStatus.BYPASSED;
  const isPart3AnswerAvailable = session.part3Status !== PartStatus.BYPASSED;
  const firstAvailableAnswerPart = isPart1AnswerAvailable ? "part1" : (isPart2AnswerAvailable ? "part2" : (isPart3AnswerAvailable ? "part3" : "part1"));

  // Samples available parts
  const isPart1SampleAvailable = (session.fullContent?.part1?.suggestionHistory?.length ?? 0) > 0;
  const isPart2SampleAvailable = (session.fullContent?.part2?.suggestionHistory?.length ?? 0) > 0;
  const isPart3SampleAvailable = (session.fullContent?.part3?.suggestionHistory?.length ?? 0) > 0;
  const firstAvailableSamplePart = isPart1SampleAvailable ? "part1" : (isPart2SampleAvailable ? "part2" : (isPart3SampleAvailable ? "part3" : "part1"));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PartNavigationHeader
        partNumber={4}
        sessionId={sessionId}
        partStatus={PartStatus.DONE}
        part1Status={session.part1Status}
        part2Status={session.part2Status}
        part3Status={session.part3Status}
      />

      <Tabs defaultValue="overview" className="w-full">
        <div className="flex justify-center">
          <TabsList>
            <TabsTrigger value="overview">Tổng quan điểm</TabsTrigger>
            <TabsTrigger value="answers">Câu trả lời bạn đã nộp</TabsTrigger>
            <TabsTrigger 
              value="samples" 
              startIcon={<Sparkles className="h-3.5 w-3.5 fill-current text-primary" />}
            >
              Câu trả lời mẫu
            </TabsTrigger>
          </TabsList>
        </div>
          
        <TabsContent value="overview" className="space-y-4">
           {/* Overall Band if possible, or just Part breakdowns */}
           {session.gradingSummary?.overallBand && (
             <Card>
               <CardContent className="flex items-center justify-between p-4">
                 <div className="space-y-1">
                   <h3 className="font-bold text-lg">Overall Band Score</h3>
                   <p className="text-sm text-muted-foreground">Điểm trung bình cộng của các phần thi đã thực hiện</p>
                 </div>
                 <div className={cn("flex items-center gap-2 font-black text-4xl truncate shrink-0", getIELTSBandInfo(session.gradingSummary.overallBand).colorClass)}>
                   <Award className="h-8 w-8" />
                   <span>{session.gradingSummary.overallBand.toFixed(1)}</span>
                 </div>
               </CardContent>

               {session.gradingMode === GradingMode.FINAL && session.gradingSummary ? (
                 <CardContent className="border-t pt-4 space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-1 p-3 rounded-xl bg-success-subtle border border-success">
                       <div className="text-xs font-medium text-success">Mạnh nhất</div>
                       <div className="font-semibold text-success">{session.gradingSummary.strongestCriterion}</div>
                     </div>
                     <div className="space-y-1 p-3 rounded-xl bg-warning-subtle border border-warning">
                       <div className="text-xs font-medium text-warning">Cần cải thiện nhất</div>
                       <div className="font-semibold text-warning">{session.gradingSummary.weakestCriterion}</div>
                     </div>
                   </div>
                   
                   <div className="space-y-2">
                      <h4 className="text-sm font-bold flex items-center gap-2">
                         <Info className="h-4 w-4 text-primary" />
                         Ưu tiên cải thiện
                      </h4>
                      <ul className="space-y-2 list-disc list-outside ml-5">
                         {session.gradingSummary.improvementPriorities.map((item: string, i: number) => (
                           <li key={i} className="text-sm text-muted-foreground">
                             {item}
                           </li>
                         ))}
                      </ul>
                   </div>
                 </CardContent>
               ) : session.gradingMode === GradingMode.PER_PART && (
                 <CardContent className="border-t pt-4">
                   <div className="flex items-center gap-2 text-sm text-muted-foreground italic">
                       <Info className="h-4 w-4 shrink-0" />
                       <span>Đánh giá tổng quát chỉ khả dụng trong chế độ <b>Chấm cuối cùng</b>. Bạn đã chọn chế độ <b>Chấm từng phần</b> cho buổi này.</span>
                   </div>
                 </CardContent>
               )}
             </Card>
           )}
           
           {/* We can show cards for Part 1, Part 2, Part 3 scores if available */}
           {/* But currently GradingResultsView takes 'grading' object. We need to extract grading from each part. */}
           
           <Accordion type="single" collapsible className="w-full space-y-4">
              {['Part 1', 'Part 2', 'Part 3'].map((label, idx) => {
                  const partNum = idx + 1;
                  const grading = partNum === 1 ? session.fullContent?.part1?.grading 
                                : partNum === 2 ? session.fullContent?.part2?.grading 
                                : session.fullContent?.part3?.grading;
                  
                  const bandInfo = getIELTSBandInfo(grading?.overallBand || 0);
                  
                  if (!grading) return null;
                  return (
                      <AccordionItem key={partNum} value={`part-${partNum}`} className="border rounded-xl px-4 bg-background">
                          <AccordionTrigger className="hover:no-underline font-semibold text-lg py-4 group">
                              <div className="flex items-center justify-between w-full pr-4 gap-4">
                                <div className="flex flex-col items-start gap-2 min-w-0 flex-1 font-bold text-base">
                                  {label}
                                </div>
                                
                                <div className="flex items-center gap-3 shrink-0 group-data-[state=open]:hidden transition-all duration-300">
                                  <div className="hidden sm:block w-24 md:w-32 lg:w-40 transition-all duration-300">
                                    <CEFRLinearProgress value={grading.overallBand} max={9} milestones={CEFR_MILESTONES} />
                                  </div>
                                  <div className={cn("text-2xl font-bold w-10 text-right", bandInfo.colorClass)}>
                                    {grading.overallBand.toFixed(1)}
                                  </div>
                                </div>
                              </div>
                          </AccordionTrigger>
                          <AccordionContent className="pt-2 pb-4">
                              <GradingResultsView grading={grading} />
                          </AccordionContent>
                      </AccordionItem>
                  )
              })}
           </Accordion>
           
           {/* If no grading results yet */}
           {(!session.fullContent?.part1?.grading && !session.fullContent?.part2?.grading && !session.fullContent?.part3?.grading) && (
             <EmptyState
               icon={Award}
               title="Chưa có kết quả chấm điểm"
               description="Hoàn thành các phần thi để xem điểm số và nhận xét chi tiết từ AI."
               variant="ghost"
               className="py-12"
               iconClassName="h-16 w-16 opacity-20"
             />
           )}
        </TabsContent>

        <TabsContent value="answers" className="space-y-4">
            <Tabs defaultValue={firstAvailableAnswerPart} className="w-full">
                <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-center mb-4">
                    {isPart1AnswerAvailable && <TabsTrigger value="part1" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 1</TabsTrigger>}
                    {isPart2AnswerAvailable && <TabsTrigger value="part2" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 2</TabsTrigger>}
                    {isPart3AnswerAvailable && <TabsTrigger value="part3" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 3</TabsTrigger>}
                </TabsList>
                
                <TabsContent value="part1">
                    {session.fullContent?.part1 && (
                         <SubmittedAnswersView 
                            partNumber={1} 
                            partDetails={{
                                ...session.fullContent.part1,
                                currentResponses: session.fullContent.part1.responses
                            }} 
                        />
                    )}
                </TabsContent>
                <TabsContent value="part2">
                    {session.fullContent?.part2 && (
                         <SubmittedAnswersView partNumber={2} partDetails={{...session.fullContent.part2}} />
                    )}
                </TabsContent>
                <TabsContent value="part3">
                    {session.fullContent?.part3 && (
                         <SubmittedAnswersView 
                            partNumber={3} 
                            partDetails={{
                                ...session.fullContent.part3,
                                currentResponses: session.fullContent.part3.responses
                            }} 
                        />
                    )}
                </TabsContent>
            </Tabs>
        </TabsContent>

        <TabsContent value="samples" className="space-y-4">
          {generateAllMutation.isPending ? (
            <LoadingBlock 
              title="Đang tạo toàn bộ câu trả lời mẫu..." 
              description="AI đang phân tích và biên soạn các câu trả lời tham khảo cho tất cả các phần."
            />
          ) : !hasAnySuggestions ? (
            <EmptyState
              icon={Sparkles}
              title="Chưa có câu trả lời mẫu"
              description="Tham khảo toàn bộ câu trả lời mẫu để học cách phát triển ý tưởng và sử dụng từ vựng nâng cao cho tất cả các phần thi."
              actionLabel="Tạo tất cả câu trả lời mẫu"
              onAction={() => setIsGenerateDialogOpen(true)}
              className="py-12"
              variant="default"
              iconClassName="bg-primary/10 text-primary h-16 w-16"
            />
          ) : (
            <div className="space-y-4">
              {/* Generation Control */}
              <div className="flex justify-center">
                <Button onClick={() => setIsGenerateDialogOpen(true)} startIcon={<Plus />}>
                  Tạo thêm câu trả lời mẫu
                </Button>
              </div>

              <Tabs defaultValue={firstAvailableSamplePart} className="w-full">
                <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-center mb-4">
                    {isPart1SampleAvailable && <TabsTrigger value="part1" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 1</TabsTrigger>}
                    {isPart2SampleAvailable && <TabsTrigger value="part2" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 2</TabsTrigger>}
                    {isPart3SampleAvailable && <TabsTrigger value="part3" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 3</TabsTrigger>}
                </TabsList>

                <TabsContent value="part1">
                  {session.fullContent?.part1?.suggestionHistory?.length ? (
                    <SampleAnswersView 
                      partNumber={1} 
                      partDetails={{
                        ...session.fullContent.part1,
                        currentResponses: session.fullContent.part1.responses
                      }}
                      suggestionHistory={session.fullContent.part1.suggestionHistory}
                      onReGenerate={() => setIsGenerateDialogOpen(true)}
                      hideReGenerate={true}
                    />
                  ) : null}
                </TabsContent>

                <TabsContent value="part2">
                  {session.fullContent?.part2?.suggestionHistory?.length ? (
                    <SampleAnswersView 
                      partNumber={2} 
                      partDetails={session.fullContent.part2}
                      suggestionHistory={session.fullContent.part2.suggestionHistory}
                      onReGenerate={() => setIsGenerateDialogOpen(true)}
                      hideReGenerate={true}
                    />
                  ) : null}
                </TabsContent>

                <TabsContent value="part3">
                  {session.fullContent?.part3?.suggestionHistory?.length ? (
                    <SampleAnswersView 
                      partNumber={3} 
                      partDetails={{
                        ...session.fullContent.part3,
                        currentResponses: session.fullContent.part3.responses
                      }}
                      suggestionHistory={session.fullContent.part3.suggestionHistory}
                      onReGenerate={() => setIsGenerateDialogOpen(true)}
                      hideReGenerate={true}
                    />
                  ) : null}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <GenerateExampleResponseDialog 
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
        onGenerate={handleGenerateAll}
        currentBand={session.gradingSummary?.overallBand || 0}
        isLoading={generateAllMutation.isPending}
        gradingMode={session.gradingMode}
        defaultScope="ALL"
      />
    </div>
  );
}
