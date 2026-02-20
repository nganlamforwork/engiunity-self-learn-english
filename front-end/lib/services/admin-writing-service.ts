import { apiClient } from "@/lib/api-client";
import type {
  AdminCreateWritingTaskRequest,
  AdminUpdateWritingTaskRequest,
  WritingTaskDifficulty,
  WritingTaskPageResponse,
  WritingTaskResponse,
  WritingTaskSubtype,
} from "@/types/writing";

export interface AdminWritingListParams {
  page?: number;
  size?: number;
  sort?: string;
  /** Filter by task source: SYSTEM, USER, AI. Omit = all */
  source?: "SYSTEM" | "USER" | "AI";
  /** Filter by task type: TASK_1, TASK_2. Omit = all */
  taskType?: "TASK_1" | "TASK_2";
  /** Search in body (đề bài) only */
  searchBody?: string;
  /** Search in name, topic, subtopic (combined) */
  search?: string;
  /** Filter by task subtype. Omit = all */
  taskSubtype?: WritingTaskSubtype;
  /** Filter by difficulty. Omit = all */
  difficulty?: WritingTaskDifficulty;
  /** Include soft-deleted tasks in the result */
  includeDeleted?: boolean;
}

export const adminWritingService = {
  /**
   * List writing tasks with filters and pagination.
   */
  listTasks: async (params?: AdminWritingListParams): Promise<WritingTaskPageResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.page != null) searchParams.set("page", String(params.page));
    if (params?.size != null) searchParams.set("size", String(params.size));
    if (params?.sort) searchParams.set("sort", params.sort);
    if (params?.source) searchParams.set("source", params.source);
    if (params?.taskType) searchParams.set("taskType", params.taskType);
    if (params?.searchBody?.trim()) searchParams.set("searchBody", params.searchBody.trim());
    if (params?.search?.trim()) searchParams.set("search", params.search.trim());
    if (params?.taskSubtype) searchParams.set("taskSubtype", params.taskSubtype);
    if (params?.difficulty) searchParams.set("difficulty", params.difficulty);
    if (params?.includeDeleted) searchParams.set("includeDeleted", "true");
    const query = searchParams.toString();
    const res = await apiClient.get<{ data: WritingTaskPageResponse; message?: string }>(
      `/admin/writing/tasks${query ? `?${query}` : ""}`
    );
    return res.data.data;
  },

  /**
   * Get a single writing task by ID.
   */
  getTask: async (id: string): Promise<WritingTaskResponse> => {
    const res = await apiClient.get<{ data: WritingTaskResponse }>(`/admin/writing/tasks/${id}`);
    return res.data.data;
  },

  /**
   * Create a new writing task (JSON body).
   */
  createTask: async (body: AdminCreateWritingTaskRequest): Promise<WritingTaskResponse> => {
    const res = await apiClient.post<{ data: WritingTaskResponse }>("/admin/writing/tasks", body);
    return res.data.data;
  },

  /**
   * Create a new writing task with illustration file (multipart).
   */
  createTaskWithFile: async (formData: FormData): Promise<WritingTaskResponse> => {
    const res = await apiClient.post<{ data: WritingTaskResponse }>(
      "/admin/writing/tasks",
      formData,
      {
        // null explicitly removes the header in Axios 1.x, overriding the instance default.
        // This lets the browser set multipart/form-data + boundary automatically.
        headers: { "Content-Type": null as any },
      }
    );
    return res.data.data;
  },

  /**
   * Update writing task metadata (full edit).
   */
  updateTask: async (id: string, body: AdminUpdateWritingTaskRequest): Promise<WritingTaskResponse> => {
    const res = await apiClient.patch<{ data: WritingTaskResponse }>(`/admin/writing/tasks/${id}`, body);
    return res.data.data;
  },

  /**
   * Delete a writing task.
   */
  deleteTask: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/writing/tasks/${id}`);
  },

  /**
   * Delete multiple writing tasks.
   */
  batchDeleteTasks: async (ids: string[]): Promise<void> => {
    await apiClient.delete("/admin/writing/tasks/batch", { data: ids });
  },

  /**
   * Upload image for Writing Task 1 illustration. Returns public URL.
   */
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<{ url: string }>("/api/v1/upload/image", formData, {
      headers: { "Content-Type": null as any },
    });
    return res.data.url;
  },
};
