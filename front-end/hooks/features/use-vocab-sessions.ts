import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vocabService } from '@/lib/services/vocab-service';
import { VocabSessionFilter, VocabSessionResponse, VocabProductionHistory } from '@/types/vocab';
import { toast } from 'sonner';

// Query Keys
export const vocabKeys = {
  all: ['vocab-sessions'] as const,
  list: (filter: VocabSessionFilter, page: number, size: number) => 
    [...vocabKeys.all, 'list', filter, page, size] as const,
  lastActive: () => [...vocabKeys.all, 'last-active'] as const,
  detail: (id: string) => [...vocabKeys.all, 'detail', id] as const,
  phaseDiscovery: (id: string) => [...vocabKeys.all, 'phase', 'discovery', id] as const,
  phaseContextualization: (id: string) => [...vocabKeys.all, 'phase', 'contextualization', id] as const,
  phaseProduction: (id: string) => [...vocabKeys.all, 'phase', 'production', id] as const,
  productionHistory: (id: string) => [...vocabKeys.all, 'production-history', id] as const,
};

// Hooks

/**
 * Hook to fetch vocab sessions with filtering and pagination.
 */
export const useVocabSessions = (
  filter: VocabSessionFilter = {}, 
  page: number = 0, 
  size: number = 10
) => {
  return useQuery({
    queryKey: vocabKeys.list(filter, page, size),
    queryFn: () => vocabService.searchSessions(filter, page, size),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
  });
};

/**
 * Hook to fetch the most recent active session.
 */
export const useLastActiveSession = () => {
  return useQuery({
    queryKey: vocabKeys.lastActive(),
    queryFn: async () => {
      try {
        return await vocabService.getLastActiveSession();
      } catch (error) {
        // Suppress 404/204 errors for last active session as it's optional
        return null;
      }
    },
    retry: false,
  });
};

/**
 * Hook to create a new session.
 */
export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: vocabService.createSession,
    onSuccess: () => {
      toast.success('Tạo phiên học thành công!');
      // Invalidate list queries to refresh the list
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      console.error('Failed to create session:', error);
      toast.error(error.response?.data?.message || 'Không thể tạo phiên học mới');
    },
  });
};

/**
 * Hook to fetch a single session details.
 */
export const useSessionDetail = (id: string) => {
  return useQuery({
    queryKey: vocabKeys.detail(id),
    queryFn: () => vocabService.getSession(id),
    enabled: !!id,
    retry: 1,
  });
};

/**
 * Hook to fetch Discovery Phase data.
 */
export const useDiscoveryPhase = (id: string) => {
  return useQuery({
    queryKey: vocabKeys.phaseDiscovery(id),
    queryFn: () => vocabService.getDiscoveryPhase(id),
    enabled: !!id,
    retry: 1,
  });
};

/**
 * Hook to fetch Contextualization Phase data.
 */
export const useContextualizationPhase = (id: string) => {
  return useQuery({
    queryKey: vocabKeys.phaseContextualization(id),
    queryFn: () => vocabService.getContextualizationPhase(id),
    enabled: !!id,
    retry: 1,
  });
};

/**
 * Hook to fetch Production Phase data.
 */
export const useProductionPhase = (id: string) => {
  return useQuery({
    queryKey: vocabKeys.phaseProduction(id),
    queryFn: () => vocabService.getProductionPhase(id),
    enabled: !!id,
    retry: 1,
  });
};

/**
 * Hook to fetch Production History.
 */
export const useProductionHistory = (id: string) => {
  return useQuery({
    queryKey: vocabKeys.productionHistory(id),
    queryFn: () => vocabService.getProductionHistory(id),
    enabled: !!id,
    retry: 1,
  });
};

/**
 * Regenerate vocabulary list.
 */
export const useRegenerateVocabulary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.regenerateVocabulary(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Đã tạo lại danh sách từ vựng!');
      queryClient.setQueryData(vocabKeys.phaseDiscovery(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi tạo lại danh sách');
    },
  });
};

/**
 * Update vocabulary list.
 */
export const useUpdateVocabulary = () => {
  const queryClient = useQueryClient();
  return useMutation<VocabSessionResponse, any, { id: string; words: any[] }>({
    mutationFn: ({ id, words }) => 
      vocabService.updateVocabularyList(id, words),
    onSuccess: (data, { id }) => {
      toast.success('Đã cập nhật danh sách!');
      queryClient.setQueryData(vocabKeys.phaseDiscovery(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật danh sách');
    },
  });
};

/**
 * Confirm vocabulary list (lock content).
 */
export const useConfirmVocabulary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.confirmVocabularyList(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Đã xác nhận danh sách từ vựng!');
      queryClient.setQueryData(vocabKeys.phaseDiscovery(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi xác nhận danh sách');
    },
  });
};

/**
 * Start Contextualization Phase (Generate Narrative).
 */
export const useStartContextualization = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.startContextualization(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Đã bắt đầu giai đoạn Ngữ cảnh hoá!');
      queryClient.setQueryData(vocabKeys.phaseContextualization(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: vocabKeys.phaseDiscovery(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi bắt đầu Ngữ cảnh hoá');
    },
  });
};

/**
 * Regenerate Narrative.
 */
export const useRegenerateNarrative = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.regenerateNarrative(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Đã tạo lại bài đọc!');
      queryClient.setQueryData(vocabKeys.phaseContextualization(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi tạo lại bài đọc');
    },
  });
};

/**
 * Transition to Production Phase (Step 2 -> Step 3).
 */
export const useTransitionToProduction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.transitionToProduction(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Giai đoạn Production đã bắt đầu!');
      queryClient.setQueryData(vocabKeys.phaseProduction(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: vocabKeys.phaseContextualization(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi chuyển sang giai đoạn Production');
    },
  });
};

/**
 * Submit writing for AI feedback.
 */
export const useSubmitWriting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userParagraph }: { id: string; userParagraph: string }) => 
      vocabService.submitWriting(id, userParagraph),
    onSuccess: (data: any, { id }) => {
      toast.success('Đã nhận được đánh giá từ AI!');
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: vocabKeys.phaseProduction(id) });
      queryClient.invalidateQueries({ queryKey: vocabKeys.productionHistory(id) });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi gửi bài viết');
    },
  });
};

/**
 * Finalize and complete session.
 */
export const useCompleteSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.completeSession(id),
    onSuccess: (data: any, id: string) => {
      toast.success('Chúc mừng! Bạn đã hoàn thành phiên học.');
      queryClient.invalidateQueries({ queryKey: vocabKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi kết thúc phiên học');
    },
  });
};

/**
 * Save draft.
 */
export const useSaveDraft = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userDraft }: { id: string; userDraft: string }) => 
      vocabService.saveDraft(id, userDraft),
    onSuccess: (data: VocabProductionHistory, { id }) => {
      // Update history list in cache to include the new/updated draft
      queryClient.setQueryData<VocabProductionHistory[]>(
        vocabKeys.productionHistory(id),
        (old = []) => {
          const exists = old.find(h => h.id === data.id);
          if (exists) {
            return old.map(h => h.id === data.id ? data : h);
          }
          // Ensure we don't have another DRAFT if we just created one (backend handles it, but client-side sync)
          const filtered = old.filter(h => h.status !== 'DRAFT');
          return [...filtered, data];
        }
      );
    },
    onError: (error: any) => {
      console.error('Failed to save draft:', error);
    },
  });
};

/**
 * Archive a session.
 */
export const useArchiveSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.archiveSession(id),
    onSuccess: () => {
      toast.success('Đã lưu trữ phiên học');
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi lưu trữ phiên học');
    },
  });
};

/**
 * Unarchive a session.
 */
export const useUnarchiveSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.unarchiveSession(id),
    onSuccess: () => {
      toast.success('Đã bỏ lưu trữ phiên học');
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi bỏ lưu trữ phiên học');
    },
  });
};

/**
 * Soft delete a session.
 */
export const useDeleteSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.deleteSession(id),
    onSuccess: () => {
      toast.success('Đã xoá phiên học');
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Lỗi khi xoá phiên học');
    },
  });
};

/**
 * Manual sync to Wordbook.
 */
export const useSyncToWordbook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vocabService.syncToWordbook(id),
    onSuccess: (data: VocabSessionResponse, id: string) => {
      toast.success("Đã đồng bộ từ vựng vào Wordbook thành công!");
      queryClient.setQueryData(vocabKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: vocabKeys.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Lỗi khi đồng bộ Wordbook");
    },
  });
};
