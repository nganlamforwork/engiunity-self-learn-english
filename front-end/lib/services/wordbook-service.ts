import { apiClient } from '@/lib/api-client';
import { BatchImportResult, PageResponse, VocabWordbook, VocabWordbookFilters, VocabWordbookStats } from '@/types/vocab';

export const wordbookService = {
  /**
   * List the user's wordbook with search and pagination.
   */
  getWordbook: async (filters: VocabWordbookFilters): Promise<PageResponse<VocabWordbook>> => {
    // We now use the specialized search endpoint for all list operations
    // to support complex filtering, even for simple searches.
    const response = await apiClient.post<PageResponse<VocabWordbook>>('/api/v1/vocab/wordbook/search', filters);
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
   * Manually adds a batch of words to the wordbook.
   */
  addWordsBatch: async (words: Partial<VocabWordbook>[]): Promise<BatchImportResult> => {
    const response = await apiClient.post<BatchImportResult>('/api/v1/vocab/wordbook/batch', words);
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
  },

  /**
   * Retrieves global wordbook statistics.
   */
  getWordbookStats: async (): Promise<VocabWordbookStats> => {
    const response = await apiClient.get<VocabWordbookStats>('/api/v1/vocab/wordbook/stats');
    return response.data;
  },

  /**
   * Exports wordbook data to CSV.
   */
  exportWordbook: async (filters: VocabWordbookFilters): Promise<Blob> => {
    // Fetch all applicable words (using a sufficiently large page size)
    const exportFilters = { ...filters, page: 0, size: 10000 };
    const response = await apiClient.post<PageResponse<VocabWordbook>>('/api/v1/vocab/wordbook/search', exportFilters);
    const words = response.data.content;

    // Define CSV Headers
    const headers = [
      'Topic', 
      'Subtopic', 
      'Word', 
      'POS', 
      'Transliteration', 
      'Definition (Vi)', 
      'Definition (En)', 
      'Example (En)', 
      'Example (Vi)', 
      'Review Count', 
      'Review History (HH:mm:ss dd/MM/yyyy)'
    ];
    
    // Map data to CSV rows
    const rows = words.map(word => {
      const reviewHistoryList = word.masteryStats.reviewHistory 
        ? word.masteryStats.reviewHistory.map(ts => {
            const d = new Date(ts);
            return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')} ${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
          }).join(', ') 
        : '';

      return [
        `"${(word.topic || '').replace(/"/g, '""')}"`,
        `"${(word.subTopic || '').replace(/"/g, '""')}"`,
        `"${word.word.replace(/"/g, '""')}"`,
        `"${word.lexicalData.pos || ''}"`,
        `"${(word.lexicalData.transliteration || '').replace(/"/g, '""')}"`,
        `"${(word.lexicalData.defVi || '').replace(/"/g, '""')}"`,
        `"${(word.lexicalData.defEn || '').replace(/"/g, '""')}"`,
        `"${(word.lexicalData.exampleEn || '').replace(/"/g, '""')}"`,
        `"${(word.lexicalData.exampleVi || '').replace(/"/g, '""')}"`,
        word.masteryStats.reviewCount,
        `"${reviewHistoryList}"`
      ].join(',');
    });

    // Join headers and rows
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n'); // Add BOM for Excel compatibility

    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  }
};
