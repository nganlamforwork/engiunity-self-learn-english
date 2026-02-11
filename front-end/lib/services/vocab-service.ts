import { apiClient } from '@/lib/api-client';
import { 
  VocabSessionFilter, 
  VocabSessionResponse, 
  PageResponse,
  CreateSessionRequest 
} from '@/types/vocab';

export const vocabService = {
  /**
   * Search for CAM sessions with advanced filtering and pagination.
   */
  searchSessions: async (
    filter: VocabSessionFilter = {}, 
    page: number = 0, 
    size: number = 10
  ): Promise<PageResponse<VocabSessionResponse>> => {
    const response = await apiClient.post<PageResponse<VocabSessionResponse>>(
      '/api/v1/vocab/sessions/search',
      filter,
      {
        params: { page, size }
      }
    );
    return response.data;
  },

  /**
   * Retrieves the most recent active session (NEW or LEARNING).
   */
  getLastActiveSession: async (): Promise<VocabSessionResponse | null> => {
    const response = await apiClient.get<VocabSessionResponse>('/api/v1/vocab/sessions/last-active');
    if (response.status === 204) return null;
    return response.data;
  },

  /**
   * Create a new CAM session.
   */
  createSession: async (data: CreateSessionRequest): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>('/api/v1/vocab/sessions', data);
    return response.data;
  },

  /**
   * Retrieves a specific session by ID.
   */
  getSession: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.get<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}`);
    return response.data;
  },

  /**
   * Regenerate vocabulary list (Phase 1).
   */
  regenerateVocabulary: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/regenerate`);
    return response.data;
  },

  /**
   * Update the vocabulary list.
   */
  updateVocabularyList: async (id: string, words: any[]): Promise<VocabSessionResponse> => {
    const response = await apiClient.put<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/vocabulary`, { words });
    return response.data;
  },

  /**
   * Lock the vocabulary list and proceed.
   */
  confirmVocabularyList: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/confirm-vocabulary`);
    return response.data;
  },

  /**
   * Start Immersion Phase (Generate Narrative).
   */
  startImmersion: async (id: string): Promise<VocabSessionResponse> => {
     const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/start-immersion`);
     return response.data;
  },

  /**
   * Regenerate Narrative (Phase 2).
   */
  regenerateNarrative: async (id: string): Promise<VocabSessionResponse> => {
     const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/regenerate-narrative`);
     return response.data;
  }
};
