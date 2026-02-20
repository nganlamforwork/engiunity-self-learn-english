import { apiClient } from "@/lib/api-client";
import { WritingAttempt, WritingAttemptStartRequest, WritingAttemptSubmitRequest } from "@/types/writing";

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
    return response.data.data;
  }

  /**
   * Start the timer for an existing writing attempt.
   */
  async startAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/start`);
    return response.data.data;
  }

  /**
   * Submit a writing attempt.
   */
  async submitAttempt(id: string, body: WritingAttemptSubmitRequest): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/submit`, body);
    return response.data.data;
  }

  /**
   * Abandon a writing attempt.
   */
  async abandonAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/abandon`);
    return response.data.data;
  }

  /**
   * Get attempt details.
   */
  async getAttempt(id: string): Promise<WritingAttempt> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data.data;
  }

  /**
   * Get all attempts for a specific task.
   */
  async getAttemptsByTaskId(taskId: string): Promise<WritingAttempt[]> {
    const response = await apiClient.get(`${this.baseUrl}/task/${taskId}`);
    return response.data.data;
  }
}

export const writingAttemptService = new WritingAttemptService();
