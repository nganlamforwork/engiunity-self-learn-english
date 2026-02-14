import { apiClient } from '@/lib/api-client';
import {
  ContextualNarrative,
  CreateSessionRequest,
  PageResponse,
  VocabProductionHistory,
  VocabSessionFilter,
  VocabSessionResponse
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
   * Retrieves a specific session by ID (Overview).
   */
  getSession: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.get<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}`);
    return response.data;
  },

  /**
   * Retrieves Discovery Phase data.
   */
  getDiscoveryPhase: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.get<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/discovery`);
    return response.data;
  },

  /**
   * Retrieves Contextualization Phase data.
   */
  getContextualizationPhase: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.get<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/contextualization`);
    return response.data;
  },

  /**
   * Retrieves Production Phase data.
   */
  getProductionPhase: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.get<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/production`);
    return response.data;
  },

  /**
   * Regenerate vocabulary list (Phase 1).
   */
  regenerateVocabulary: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/discovery/regenerate`);
    return response.data;
  },

  /**
   * Update the vocabulary list.
   */
  updateVocabularyList: async (id: string, words: any[]): Promise<VocabSessionResponse> => {
    const response = await apiClient.put<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/discovery/vocabulary`, { words });
    return response.data;
  },

  /**
   * Lock the vocabulary list and proceed.
   */
  confirmVocabularyList: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/discovery/confirm`);
    return response.data;
  },

  /**
   * Start Contextualization Phase (Step 1 -> Step 2).
   */
  startContextualization: async (id: string): Promise<VocabSessionResponse> => {
     const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/discovery/transition`);
     return response.data;
  },

  /**
   * Regenerate Narrative (Phase 2).
   */
  regenerateNarrative: async (id: string): Promise<VocabSessionResponse> => {
     const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/contextualization/regenerate`);
     return response.data;
  },

  getNarrativeVersions: async (id: string): Promise<ContextualNarrative[]> => {
    const response = await apiClient.get<ContextualNarrative[]>(`/api/v1/vocab/sessions/${id}/narrative/versions`);
    return response.data;
  },

  /**
   * Transition to Production Phase (Step 2 -> Step 3).
   */
  transitionToProduction: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/contextualization/transition`);
    return response.data;
  },

  /**
   * Submit writing for AI evaluation (Phase 3).
   */
  submitWriting: async (id: string, userParagraph: string): Promise<any> => {
    const response = await apiClient.post<any>(`/api/v1/vocab/sessions/${id}/production/submit`, { userParagraph });
    return response.data;
  },

  /**
   * Get production history.
   */
  getProductionHistory: async (id: string): Promise<any[]> => {
    const response = await apiClient.get<any[]>(`/api/v1/vocab/sessions/${id}/production/history`);
    return response.data;
  },

  /**
   * Finalize and complete the session.
   */
  completeSession: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/complete`);
    return response.data;
  },

  /**
   * Save a draft of the user's paragraph (Phase 3).
   */
  saveDraft: async (id: string, userDraft: string): Promise<VocabProductionHistory> => {
    const response = await apiClient.post<VocabProductionHistory>(`/api/v1/vocab/sessions/${id}/production/draft`, { userDraft });
    return response.data;
  },

  syncToWordbook: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/sync-wordbook`);
    return response.data;
  },

  archiveSession: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/archive`);
    return response.data;
  },

  unarchiveSession: async (id: string): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>(`/api/v1/vocab/sessions/${id}/unarchive`);
    return response.data;
  },

  /**
   * Soft delete a session (must be archived first).
   */
  deleteSession: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/v1/vocab/sessions/${id}`);
  }
};
