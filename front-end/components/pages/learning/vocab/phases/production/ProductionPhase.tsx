"use client";

import React, { useState } from 'react';
import { VocabSessionResponse, SessionPhase } from '@/types/vocab';
import { PenTool, History } from 'lucide-react';
import { 
  useSubmitWriting, 
  useCompleteSession,
  useProductionHistory
} from '@/hooks/features/use-vocab-sessions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from 'next/navigation';
import { PhaseNavigationHeader } from '../PhaseNavigationHeader';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { formSchema, FormValues } from './schema';
import { wrapKeywords } from './utils';
import { HistorySection } from './HistorySection';
import { WritingArea } from './WritingArea';
import { VocabularyList } from './VocabularyList';

interface ProductionPhaseProps {
  session: VocabSessionResponse;
}

export const ProductionPhase: React.FC<ProductionPhaseProps> = ({ session }) => {
  const { id, content } = session;
  const { words } = content;
  
  const [activeTab, setActiveTab] = useState('writing');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const router = useRouter();
  const { data: history = [], refetch: refetchHistory } = useProductionHistory(id);
  
  const submitMutation = useSubmitWriting();
  const completeMutation = useCompleteSession();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userParagraph: "",
    },
  });

  const { watch } = form;
  const draft = watch("userParagraph");

  const lastAttempt = history.length > 0 
    ? history[history.length - 1] 
    : null;

  const onSubmit = (values: FormValues) => {
    const processedParagraph = wrapKeywords(values.userParagraph, words);
    submitMutation.mutate({ id, userParagraph: processedParagraph }, {
        onSuccess: () => {
            form.reset();
            refetchHistory();
            setActiveTab('history');
        }
    });
  };

  const handleComplete = () => {
    completeMutation.mutate(id, {
        onSuccess: () => {
             router.push(`/learning/vocabulary/cam-method/sessions/${id}`);
        }
    });
  };

  // Calculate word usage
  const usedWordsCount = words.filter(word => 
    draft.toLowerCase().includes(word.word.toLowerCase())
  ).length;
  const usagePercentage = Math.round((usedWordsCount / words.length) * 100);

  const productionStatus = session.journey.phaseStates?.production?.status;
  const isCompleted = productionStatus === 'COMPLETED';

  return (
    <div className="space-y-6 mx-auto pb-20">
      <PhaseNavigationHeader 
        phase={SessionPhase.PRODUCTION}
        sessionId={id}
        onNext={!isCompleted ? handleComplete : undefined}
        nextLoading={completeMutation.isPending}
        nextDisabled={!lastAttempt || lastAttempt.aiEvaluation.score < 50 || isCompleted}
        nextLabel={isCompleted ? "Đã hoàn thành phiên" : "Hoàn thành phiên học"}
      />

      <Tabs 
        defaultValue="writing" 
        className="w-full" 
        value={activeTab} 
        onValueChange={setActiveTab}
      >
        {history.length > 0 && (
          <div className="flex items-center justify-between mb-4 px-1">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="writing" className="gap-2">
                <PenTool size={14} /> Thử thách mới
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <History size={14} /> Lịch sử đánh giá ({history.length})
              </TabsTrigger>
            </TabsList>
          </div>
        )}

        <TabsContent value="writing" className="mt-0 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex flex-col lg:flex-row items-start transition-all duration-500 ease-in-out gap-6">
            
            <WritingArea 
              form={form}
              onSubmit={onSubmit}
              isPending={submitMutation.isPending}
              draft={draft}
              wordsLength={words.length}
              usedWordsCount={usedWordsCount}
              usagePercentage={usagePercentage}
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
            />

            <VocabularyList 
              words={words}
              draft={draft}
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
            />
          </div>
        </TabsContent>

        {history.length > 0 && (
          <TabsContent value="history" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
            <HistorySection history={history} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
