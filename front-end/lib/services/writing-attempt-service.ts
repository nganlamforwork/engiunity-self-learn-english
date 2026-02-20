import { apiClient } from "@/lib/api-client";
import { WritingAttempt, WritingAttemptStartRequest, WritingAttemptSubmitRequest } from "@/types/writing";

/**
 * Service for managing writing attempts (practice sessions).
 */
class WritingAttemptService {
  private readonly baseUrl = `/api/v1/writing/attempts`;

  /**
   * Start a new writing attempt.
   */
  async startAttempt(body: WritingAttemptStartRequest): Promise<WritingAttempt> {
    const response = await apiClient.post(`${this.baseUrl}/start`, body);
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
}

export const writingAttemptService = new WritingAttemptService();
