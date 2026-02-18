import { apiClient } from '@/lib/api-client';
import { formatCSVCell } from '@/lib/utils';
import {
    CreateSpeakingSimulationSessionRequest,
    GenerateExampleResponseRequest,
    PartDetailsResponse,
    QuestionGenerationRequest,
    QuestionGenerationResponse,
    SessionSummaryResponse,
    SpeakingSimulationSession,
    SpeakingSimulationSessionFilter,
    SubmitPartRequest,
    SubmitResponseRequest,
    UpdateSessionMetadataRequest
} from '@/types/speaking-simulation';

interface PaginatedSessionsResponse {
  content: SpeakingSimulationSession[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export const speakingSimulationService = {
  /**
   * List/Search simulation sessions with filters and pagination.
   */
  searchSessions: async (
    filter: SpeakingSimulationSessionFilter,
    page: number,
    size: number
  ): Promise<PaginatedSessionsResponse> => {
    const response = await apiClient.post<PaginatedSessionsResponse>(
      `/api/v1/speaking/simulation/sessions/search?page=${page}&size=${size}`,
      filter
    );
    return response.data;
  },

  /**
   * Fetches full session details.
   */
  getSessionDetails: async (id: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.get<SpeakingSimulationSession>(`/api/v1/speaking/simulation/sessions/${id}`);
    return response.data;
  },

  /**
   * Generate AI questions for a new session.
   */
  generateQuestions: async (request: QuestionGenerationRequest): Promise<QuestionGenerationResponse> => {
    const response = await apiClient.post<QuestionGenerationResponse>(
      '/api/v1/speaking/simulation/questions/generate',
      request
    );
    return response.data;
  },

  /**
   * Create a new simulation session.
   */
  createSession: async (request: CreateSpeakingSimulationSessionRequest): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>('/api/v1/speaking/simulation/sessions', request);
    return response.data;
  },

  /**
   * Archive a session.
   */
  archiveSession: async (id: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(`/api/v1/speaking/simulation/sessions/${id}/archive`);
    return response.data;
  },

  /**
   * Unarchive a session.
   */
  unarchiveSession: async (id: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(`/api/v1/speaking/simulation/sessions/${id}/unarchive`);
    return response.data;
  },

  /**
   * Update session title and metadata (difficulty, source, notes). Partial update.
   */
  updateSessionMetadata: async (
    id: string,
    request: UpdateSessionMetadataRequest
  ): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.patch<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${id}`,
      request
    );
    return response.data;
  },

  /**
   * Clone an existing session.
   */
  cloneSession: async (id: string, name: string, gradingMode: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${id}/clone`,
      { name, gradingMode }
    );
    return response.data;
  },

  /**
   * Delete a session (permanently).
   */
  deleteSession: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/v1/speaking/simulation/sessions/${id}`);
  },

  /**
   * Fetch specific part details.
   */
  getPartDetails: async (sessionId: string, partNumber: number): Promise<PartDetailsResponse> => {
    const response = await apiClient.get<PartDetailsResponse>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}`
    );
    return response.data;
  },

  /**
   * Submit an individual response (progressive save).
   */
  submitResponse: async (sessionId: string, request: SubmitResponseRequest): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/responses`,
      request
    );
    return response.data;
  },

  /**
   * Submit a full part.
   */
  submitPart: async (sessionId: string, partNumber: number, request: SubmitPartRequest): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}/submit`,
      request
    );
    return response.data;
  },

  /**
   * Submit and grade all (FINAL mode).
   */
  submitAndGradeAll: async (sessionId: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/submit-all`
    );
    return response.data;
  },

  /**
   * Grade a part manually (PER_PART mode).
   */
  gradePart: async (sessionId: string, partNumber: number): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}/grade`
    );
    return response.data;
  },

  /**
   * Fetch session summary details.
   */
  getSessionSummary: async (sessionId: string): Promise<SessionSummaryResponse> => {
    const response = await apiClient.get<SessionSummaryResponse>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/summary`
    );
    return response.data;
  },

  /**
   * Generate AI example responses for a specific part.
   */
  generateExampleResponses: async (
    sessionId: string,
    partNumber: number,
    request: GenerateExampleResponseRequest
  ): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}/example-responses`,
      request
    );
    return response.data;
  },

  /**
   * Generate AI example responses for all parts (FINAL mode only).
   */
  generateAllExampleResponses: async (
    sessionId: string,
    request: GenerateExampleResponseRequest
  ): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.post<SpeakingSimulationSession>(
      `/api/v1/speaking/simulation/sessions/${sessionId}/example-responses-all`,
      request
    );
    return response.data;
  },

  /**
   * Logic to format session data into a CSV Blob.
   */
  generateCsvBlob: (session: SpeakingSimulationSession): Blob | null => {
    const content = session.fullContent;
    if (!content) return null;

    const rows: string[][] = [
      ["Topic", "Subtopic", "Part Number", "Question content"]
    ];

    // Part 1
    if (content.part1?.questions) {
      content.part1.questions.forEach((q) => {
        rows.push([
          session.part1Topic || "",
          session.part1Subtopic || "",
          "1",
          q.questionText
        ]);
      });
    }

    // Part 2
    if (content.part2?.cueCard) {
      const cueCard = content.part2.cueCard;
      const combinedCueCard = [
        cueCard.instructions,
        ...cueCard.bulletPoints.map(point => `- ${point}`)
      ].join("\n");

      rows.push([
        session.part2And3Topic || "",
        session.part2And3Subtopic || "",
        "2",
        combinedCueCard
      ]);
    }

    // Part 3
    if (content.part3?.questions) {
      content.part3.questions.forEach((q) => {
        rows.push([
          session.part2And3Topic || "",
          session.part2And3Subtopic || "",
          "3",
          q.questionText
        ]);
      });
    }

    // Join headers and rows with BOM for Excel compatibility
    const csvContent = '\uFEFF' + rows
      .map(row => row.map(cell => formatCSVCell(cell)).join(","))
      .join("\n");

    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  },

  /**
   * Logic to generate a sample CSV template for import.
   */
  generateImportTemplateBlob: (): Blob => {
    const rows: string[][] = [
      ["Topic", "Subtopic", "Part Number", "Question content"],
      ["Daily Life", "Morning Routine", "1", "What is the first thing you do when you wake up?"],
      ["Daily Life", "Morning Routine", "1", "How do you usually feel in the morning?"],
      ["A Memorable Trip", "Travel Experience", "2", "Describe a trip you took that you remember well.\nYou should say:\n- Where you went\n- When you went\n- Who you went with\nAnd explain why you remember it so well."],
      ["Travel", "Importance of Tourism", "3", "Why do you think tourism is important for some countries?"],
      ["Travel", "Impact of Tourism", "3", "Are there any negative effects of tourism on local cultures?"],
    ];

    const csvContent = '\uFEFF' + rows
      .map(row => row.map(cell => formatCSVCell(cell)).join(","))
      .join("\n");

    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  }
};
