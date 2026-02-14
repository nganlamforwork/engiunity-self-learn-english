import { apiClient } from '@/lib/api-client';
import {
  PageResponse,
  VocabWordbook,
  WordbookFilters
} from '@/types/vocab';

export const wordbookService = {
  /**
   * List the user's wordbook with search and pagination.
   */
  getWordbook: async (filters: WordbookFilters = {}): Promise<PageResponse<VocabWordbook>> => {
    const { search, page = 0, size = 20 } = filters;
    const response = await apiClient.get<PageResponse<VocabWordbook>>('/api/v1/vocab/wordbook', {
      params: { search, page, size }
    });
    return response.data;
  },

  /**
   * Retrieves details for a specific word.
   */
  getWordDetails: async (wordId: string): Promise<VocabWordbook> => {
    const response = await apiClient.get<VocabWordbook>(`/api/v1/vocab/wordbook/${wordId}`);
    return response.data;
  },

  /**
   * Manually adds a word to the wordbook.
   */
  addWord: async (word: Partial<VocabWordbook>): Promise<VocabWordbook> => {
    const response = await apiClient.post<VocabWordbook>('/api/v1/vocab/wordbook', word);
    return response.data;
  },

  /**
   * Marks a word as reviewed (Simplified SRS).
   */
  markAsReviewed: async (wordId: string): Promise<VocabWordbook> => {
    const response = await apiClient.patch<VocabWordbook>(`/api/v1/vocab/wordbook/${wordId}/review`);
    return response.data;
  },

  /**
   * Soft deletes a word from the wordbook.
   */
  deleteWord: async (wordId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/vocab/wordbook/${wordId}`);
  },

  /**
   * Updates an existing word in the wordbook.
   */
  updateWord: async (wordId: string, word: Partial<VocabWordbook>): Promise<VocabWordbook> => {
    const response = await apiClient.put<VocabWordbook>(`/api/v1/vocab/wordbook/${wordId}`, word);
    return response.data;
  }
};
