import { apiClient } from "@/lib/api-client";
import { CreateWritingExampleRequest, WritingAttempt, WritingAttemptPageResponse, WritingAttemptStartRequest, WritingAttemptSubmitRequest } from "@/types/writing";

/**
 * Service for managing writing attempts (practice sessions).
 */
class WritingAttemptService {
  private readonly baseUrl = `/api/v1/writing/attempts`;

  /**
   * Create a new writing attempt (Not Started).
   */
  async createAttempt(body: WritingAttemptStartRequest): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}`, body);
    return response.data?.data ?? null;
  }

  /**
   * Start the timer for an existing writing attempt.
   */
  async startAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/start`);
    return response.data?.data ?? null;
  }

  /**
   * Submit a writing attempt.
   */
  async submitAttempt(id: string, body: WritingAttemptSubmitRequest): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/submit`, body);
    return response.data?.data ?? null;
  }

  /**
   * Abandon a writing attempt.
   */
  async abandonAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/abandon`);
    return response.data?.data ?? null;
  }

  /**
   * Get attempt details.
   */
  async getAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data?.data ?? null;
  }

  /**
   * Get all attempts for a specific task with pagination.
   */
  async getAttemptsByTaskId(taskId: string, page: number = 0, size: number = 3): Promise<WritingAttemptPageResponse> {
    const response = await apiClient.get(`${this.baseUrl}/task/${taskId}`, {
      params: { page, size }
    });
    return response.data?.data ?? { content: [], totalElements: 0, totalPages: 0, size, number: page };
  }

  /**
   * Get the current active writing session for the user.
   * @param taskId Optional task ID to filter by.
   */
  async getActiveAttempt(taskId?: string): Promise<WritingAttempt | null> {
    const response = await apiClient.get(`${this.baseUrl}/active`, {
      params: { taskId }
    });
    return response.data?.data ?? null;
  }

  /**
   * Request AI grading for a submitted attempt.
   */
  async gradeAttempt(id: string): Promise<WritingAttempt | null> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/grade`);
    return response.data?.data ?? null;
  }

  /**
   * Request AI refined example responses for an attempt.
   */
  async refineSample(id: string, body: CreateWritingExampleRequest): Promise<WritingAttempt | null> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/sample-answer/refine`, body);
    return response.data?.data ?? null;
  }
}

export const writingAttemptService = new WritingAttemptService();
