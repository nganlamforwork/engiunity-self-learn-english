import { wordbookService } from '@/lib/services/wordbook-service';
import { VocabWordbook, VocabWordbookFilters } from '@/types/vocab';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const useWordbook = (filters: VocabWordbookFilters = {}) => {
  const queryClient = useQueryClient();

  // Fetch words with search and pagination
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['wordbook', filters],
    queryFn: () => wordbookService.getWordbook(filters),
    placeholderData: (previousData) => previousData,
  });

  // Mark word as reviewed
  const reviewMutation = useMutation({
    mutationFn: (wordId: string) => wordbookService.markAsReviewed(wordId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      toast.success('Đã đánh dấu đã thuộc thành công!');
    },
    onError: (err: any) => {
      toast.error('Không thể cập nhật trạng thái: ' + (err.response?.data?.message || err.message));
    }
  });

  // Delete word
  const deleteMutation = useMutation({
    mutationFn: (wordId: string) => wordbookService.deleteWord(wordId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      toast.success('Đã xóa từ vựng khỏi Wordbook');
    },
    onError: (err: any) => {
      toast.error('Lỗi khi xóa từ: ' + (err.response?.data?.message || err.message));
    }
  });

  // Add word manually
  const addWordMutation = useMutation({
    mutationFn: (word: Partial<VocabWordbook>) => wordbookService.addWord(word),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      toast.success('Đã thêm từ vựng mới!');
    },
    onError: (err: any) => {
      toast.error('Lỗi khi thêm từ: ' + (err.response?.data?.message || err.message));
    }
  });

  // Update word details
  const updateMutation = useMutation({
    mutationFn: ({ id, word }: { id: string, word: Partial<VocabWordbook> }) => 
      wordbookService.updateWord(id, word),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      toast.success('Đã cập nhật từ vựng thành công!');
    },
    onError: (err: any) => {
      toast.error('Lỗi khi cập nhật từ: ' + (err.response?.data?.message || err.message));
    }
  });

  return {
    words: data?.content || [],
    totalElements: data?.totalElements || 0,
    totalPages: data?.totalPages || 0,
    isLoading,
    error,
    refetch,
    markAsReviewed: (id: string) => reviewMutation.mutate(id),
    isReviewing: reviewMutation.isPending,
    deleteWord: (id: string) => deleteMutation.mutate(id),
    isDeleting: deleteMutation.isPending,
    addWord: (word: Partial<VocabWordbook>) => addWordMutation.mutate(word),
    isAdding: addWordMutation.isPending,
    updateWord: (id: string, word: Partial<VocabWordbook>) => updateMutation.mutate({ id, word }),
    isUpdating: updateMutation.isPending
  };
};

export const useWordbookStats = () => {
  return useQuery({
    queryKey: ['wordbook', 'stats'],
    queryFn: () => wordbookService.getWordbookStats(),
    refetchOnWindowFocus: true,
  });
};
