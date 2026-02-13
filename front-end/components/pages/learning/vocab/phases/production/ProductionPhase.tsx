"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VocabSessionResponse, SessionPhase, VocabProductionHistory } from '@/types/vocab';
import { PenTool, History } from 'lucide-react';
import { 
  useSubmitWriting, 
  useCompleteSession,
  useProductionHistory,
  useSaveDraft
} from '@/hooks/features/use-vocab-sessions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from 'next/navigation';
import { PhaseNavigationHeader } from '../PhaseNavigationHeader';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from 'sonner';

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
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const lastManualSaveRef = useRef<number>(0);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const router = useRouter();
  const { data: history = [], refetch: refetchHistory } = useProductionHistory(id);
  
  // Find initial draft from history
  const draftFromHistory = history.find(h => h.status === 'DRAFT')?.userParagraph || '';
  
  const submitMutation = useSubmitWriting();
  const completeMutation = useCompleteSession();
  const saveMutation = useSaveDraft();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userParagraph: draftFromHistory,
    },
  });

  const { watch, reset } = form;
  const draft = watch("userParagraph");

  // Sync form when history loads (for first load persistence)
  useEffect(() => {
    if (draftFromHistory && !draft) {
      reset({ userParagraph: draftFromHistory });
    }
  }, [draftFromHistory, reset, draft]);

  const isDirty = draft !== draftFromHistory;

  const performSave = useCallback(() => {
    if (!isDirty || saveStatus === 'saving') return;
    
    setSaveStatus('saving');
    saveMutation.mutate({ id, userDraft: draft }, {
      onSuccess: () => {
        setSaveStatus('saved');
        setLastSavedAt(new Date());
      },
      onError: () => {
        setSaveStatus('error');
      }
    });

    // Reset auto-save timer whenever we perform a manual or auto save
    if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
    }
  }, [id, draft, isDirty, saveStatus, saveMutation]);

  const handleManualSave = useCallback(() => {
    const now = Date.now();
    const timeSinceLastSave = now - lastManualSaveRef.current;
    
    if (timeSinceLastSave < 5000) {
        const remaining = Math.ceil((5000 - timeSinceLastSave) / 1000);
        toast.info(`Vui lòng đợi ${remaining} giây trước khi lưu tiếp`);
        return;
    }

    lastManualSaveRef.current = now;
    performSave();
  }, [performSave]);

  // Keyboard shortcut for saving (Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleManualSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualSave]);

  // Auto-save logic (30 seconds)
  useEffect(() => {
    if (!isDirty) {
      if (saveStatus !== 'idle' && draft === draftFromHistory) setSaveStatus('idle');
      return;
    }

    autoSaveTimerRef.current = setTimeout(() => {
        performSave();
    }, 30000);

    return () => {
        if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [isDirty, performSave, saveStatus, draft, draftFromHistory]);

  // Calculate last completed attempt for navigation
  const lastCompletedAttempt = [...history].reverse().find(h => h.status === 'COMPLETED');
  const completedHistory = history.filter(h => h.status === 'COMPLETED');

  const onSubmit = (values: FormValues) => {
    const processedParagraph = wrapKeywords(values.userParagraph, words);
    submitMutation.mutate({ id, userParagraph: processedParagraph }, {
        onSuccess: () => {
            form.reset({ userParagraph: "" });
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
        nextDisabled={!lastCompletedAttempt || (lastCompletedAttempt.aiEvaluation?.score || 0) < 50 || isCompleted}
        nextLabel={isCompleted ? "Đã hoàn thành phiên" : "Hoàn thành phiên học"}
      />

      <Tabs 
        defaultValue="writing" 
        className="w-full" 
        value={activeTab} 
        onValueChange={setActiveTab}
      >
        {completedHistory.length > 0 && (
          <div className="flex items-center justify-between mb-4 px-1">
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="writing" className="gap-2">
                <PenTool size={14} /> Thử thách mới
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <History size={14} /> Lịch sử đánh giá ({completedHistory.length})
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
              saveStatus={saveStatus}
              lastSavedAt={lastSavedAt}
              onSave={handleManualSave}
              isDirty={isDirty}
            />

            <VocabularyList 
              words={words}
              draft={draft}
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
            />
          </div>
        </TabsContent>

        {completedHistory.length > 0 && (
          <TabsContent value="history" className="mt-0 focus-visible:outline-none space-y-6 animate-in fade-in-50 duration-300">
            <HistorySection history={completedHistory} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
