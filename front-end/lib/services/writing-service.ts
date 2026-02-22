import { apiClient } from "@/lib/api-client";
import { AdminCreateWritingTaskRequest, AdminUpdateWritingTaskRequest, CreateWritingExampleRequest, WritingExampleResponse, WritingTaskFilter, WritingTaskPageResponse, WritingTaskResponse } from "@/types/writing";

/**
 * Service for user-facing writing task operations.
 */
class WritingService {
  private readonly baseUrl = `/api/v1/writing/tasks`;

  /**
   * Search tasks for the current user.
   */
  async listTasks(params: WritingListParams & { page?: number; size?: number }): Promise<WritingTaskPageResponse> {
    const { page = 0, size = 12, ...filter } = params;
    const response = await apiClient.post(`${this.baseUrl}/search?page=${page}&size=${size}`, filter);
    return response.data.data;
  }

  /**
   * Get a specific task by ID.
   */
  async getTask(id: string): Promise<WritingTaskResponse> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data.data;
  }

  /**
   * Create a personal task.
   */
  async createTask(body: AdminCreateWritingTaskRequest | FormData): Promise<WritingTaskResponse> {
    const isMultipart = body instanceof FormData;
    const config = isMultipart ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await apiClient.post(this.baseUrl, body, config);
    return response.data.data;
  }

  /**
   * Update a personal task.
   */
  async updateTask(id: string, body: AdminUpdateWritingTaskRequest): Promise<WritingTaskResponse> {
    const response = await apiClient.patch(`${this.baseUrl}/${id}`, body);
    return response.data.data;
  }

  /**
   * Create a personal task using AI.
   */
  async createAITask(body: CreateAIWritingTaskRequest): Promise<WritingTaskResponse> {
    const response = await apiClient.post(`${this.baseUrl}/ai`, body);
    return response.data.data;
  }
  /**
   * Request AI to create a new sample answer for a task.
   */
  async createSampleAnswer(id: string, body: CreateWritingExampleRequest): Promise<WritingExampleResponse[]> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/sample-answer/create`, body);
    return response.data.data;
  }

  /**
   * Get AI sample answers for a task.
   */
  async getSamples(id: string): Promise<WritingExampleResponse[]> {
    const response = await apiClient.get(`${this.baseUrl}/${id}/samples`);
    return response.data.data;
  }
}

export const writingService = new WritingService();
export type WritingListParams = WritingTaskFilter & { page?: number; size?: number };

import { CreateAIWritingTaskRequest } from "@/types/writing";
