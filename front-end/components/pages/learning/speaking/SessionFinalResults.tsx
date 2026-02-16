import { GradingResultsView } from '@/components/pages/learning/speaking/parts/GradingResultsView';
import { SubmittedAnswersView } from '@/components/pages/learning/speaking/parts/SubmittedAnswersView';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CEFR_MILESTONES } from '@/components/ui/cefr-circular-progress';
import { CEFRLinearProgress } from '@/components/ui/cefr-linear-progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSimulationSession } from '@/hooks/features/use-speaking-sessions';
import { getIELTSBandInfo } from '@/lib/constants/ielts-mapping';
import { cn } from '@/lib/utils';
import { PartStatus } from '@/types/speaking-simulation';
import { Award, Info, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SessionFinalResultsProps {
  sessionId: string;
}

export function SessionFinalResults({ sessionId }: SessionFinalResultsProps) {
  const router = useRouter();
  const { data: session, isLoading } = useSimulationSession(sessionId);

  if (isLoading || !session) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Aggregate results and answers from all parts
  // We can reuse GradingResultsView but maybe we need a wrapper around it for each part?
  // Or just tabs for each part in the "Answers" section.

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-black text-primary">Tổng quan điểm</CardTitle>
          <CardDescription>Xem lại hiệu suất của bạn trên tất cả các phần của bài kiểm tra.</CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <div className="flex justify-center mb-4">
          <TabsList className="grid w-full max-w-[400px] grid-cols-2">
            <TabsTrigger value="overview">Tổng quan điểm</TabsTrigger>
            <TabsTrigger value="answers">Câu trả lời bạn đã nộp</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4">
           {/* Overall Band if possible, or just Part breakdowns */}
           {session.overallBand && (
             <Card>
               <CardContent className="flex items-center justify-between p-4">
                 <div className="space-y-1">
                   <h3 className="font-bold text-lg">Overall Band Score</h3>
                   <p className="text-sm text-muted-foreground">Điểm trung bình cộng của 3 phần thi</p>
                 </div>
                 <div className={cn("flex items-center gap-2 font-black text-4xl", getIELTSBandInfo(session.overallBand).colorClass)}>
                   <Award className="h-8 w-8" />
                   <span>{session.overallBand.toFixed(1)}</span>
                 </div>
               </CardContent>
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
             <div className="text-center text-muted-foreground italic py-10">
               No grading results available yet. Complete the parts to see your scores.
             </div>
           )}
        </TabsContent>

        <TabsContent value="answers" className="space-y-8">
            {/* Accordion for each part's answers? or just list them? */}
            {/* Let's use Tabs for parts inside this tab or just stacked cards */}
            
            <Tabs defaultValue="part1" className="w-full">
                <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-center mb-4">
                    <TabsTrigger value="part1" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 1</TabsTrigger>
                    <TabsTrigger value="part2" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 2</TabsTrigger>
                    <TabsTrigger value="part3" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary border border-transparent data-[state=active]:border-primary/20">Part 3</TabsTrigger>
                </TabsList>
                
                <TabsContent value="part1">
                    {session.part1Status === PartStatus.BYPASSED ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed rounded-2xl bg-muted italic text-muted-foreground">
                            <Info className="h-6 w-6 mb-2" />
                            Phần này không được chọn trong buổi luyện tập này.
                        </div>
                    ) : session.fullContent?.part1 && (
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
                    {session.part2Status === PartStatus.BYPASSED ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed rounded-2xl bg-muted/30 italic text-muted-foreground">
                            <Info className="h-6 w-6 mb-2" />
                            Phần này không được chọn trong buổi luyện tập này.
                        </div>
                    ) : session.fullContent?.part2 && (
                         <SubmittedAnswersView partNumber={2} partDetails={{...session.fullContent.part2}} />
                    )}
                </TabsContent>
                <TabsContent value="part3">
                    {session.part3Status === PartStatus.BYPASSED ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed rounded-2xl bg-muted/30 italic text-muted-foreground">
                            <Info className="h-6 w-6 mb-2" />
                            Phần này không được chọn trong buổi luyện tập này.
                        </div>
                    ) : session.fullContent?.part3 && (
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
      </Tabs>
    </div>
  );
}
