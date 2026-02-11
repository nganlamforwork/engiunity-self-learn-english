import { apiClient } from '@/lib/api-client';
import { 
  VocabSessionFilter, 
  VocabSessionResponse, 
  PageResponse 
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
  createSession: async (data: {
    topic: string;
    subTopic?: string;
    level: string;
    sourceTag: string;
    wordCount: number;
    manualWords?: string[];
  }): Promise<VocabSessionResponse> => {
    const response = await apiClient.post<VocabSessionResponse>('/api/v1/vocab/sessions', data);
    return response.data;
  }
};
