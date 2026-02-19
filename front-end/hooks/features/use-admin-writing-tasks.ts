import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type {
  WritingTaskResponse,
  WritingTaskPageResponse,
  AdminCreateWritingTaskRequest,
  AdminUpdateWritingTaskRequest,
} from "@/types/writing";


export const adminWritingKeys = {
  all: ["admin", "writing-tasks"] as const,
  lists: () => [...adminWritingKeys.all, "list"] as const,
  list: (params: AdminWritingListParams) => [...adminWritingKeys.lists(), params] as const,
  detail: (id: string) => [...adminWritingKeys.all, "detail", id] as const,
};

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
}

async function fetchList(params?: AdminWritingListParams): Promise<{ data: WritingTaskPageResponse }> {
  const searchParams = new URLSearchParams();
  if (params?.page != null) searchParams.set("page", String(params.page));
  if (params?.size != null) searchParams.set("size", String(params.size));
  if (params?.sort) searchParams.set("sort", params.sort);
  if (params?.source) searchParams.set("source", params.source);
  if (params?.taskType) searchParams.set("taskType", params.taskType);
  if (params?.searchBody?.trim()) searchParams.set("searchBody", params.searchBody.trim());
  if (params?.search?.trim()) searchParams.set("search", params.search.trim());
  const query = searchParams.toString();
  const res = await apiClient.get<{ data: WritingTaskPageResponse; message?: string }>(
    `/admin/writing/tasks${query ? `?${query}` : ""}`
  );
  return { data: res.data.data };
}

async function fetchOne(id: string): Promise<WritingTaskResponse> {
  const res = await apiClient.get<{ data: WritingTaskResponse }>(`/admin/writing/tasks/${id}`);
  return res.data.data;
}

export function useAdminWritingTasks(params?: AdminWritingListParams) {
  return useQuery({
    queryKey: adminWritingKeys.list(params ?? {}),
    queryFn: () => fetchList(params),
  });
}

export function useAdminWritingTask(id: string | null) {
  return useQuery({
    queryKey: adminWritingKeys.detail(id ?? ""),
    queryFn: () => fetchOne(id!),
    enabled: !!id,
  });
}

export type CreateWritingTaskInput =
  | { type: "json"; body: AdminCreateWritingTaskRequest }
  | { type: "multipart"; formData: FormData };

export function useCreateWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateWritingTaskInput) => {
      if (input.type === "multipart") {
        const res = await apiClient.post<{ data: WritingTaskResponse }>(
          "/admin/writing/tasks",
          input.formData,
          {
            // Omit Content-Type so browser sets multipart/form-data; boundary=...
            headers: { "Content-Type": false } as Record<string, unknown>,
          }
        );
        return res.data.data;
      }
      const res = await apiClient.post<{ data: WritingTaskResponse }>(
        "/admin/writing/tasks",
        input.body
      );
      return res.data.data;
    },
    onSuccess: () => {
      toast.success("Tạo đề thi thành công");
      queryClient.invalidateQueries({ queryKey: adminWritingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Tạo đề thi thất bại");
    },
  });
}

export function useUpdateWritingTaskMetadata() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: AdminUpdateWritingTaskRequest;
    }) => {
      const res = await apiClient.patch<{ data: WritingTaskResponse }>(
        `/admin/writing/tasks/${id}`,
        body
      );
      return res.data.data;
    },
    onSuccess: (data) => {
      toast.success("Cập nhật đề thi thành công");
      queryClient.invalidateQueries({ queryKey: adminWritingKeys.lists() });
      if (data?.id) queryClient.invalidateQueries({ queryKey: adminWritingKeys.detail(data.id) });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Cập nhật thất bại");
    },
  });
}

export function useDeleteWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/admin/writing/tasks/${id}`);
    },
    onSuccess: () => {
      toast.success("Đã xóa đề thi");
      queryClient.invalidateQueries({ queryKey: adminWritingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Xóa thất bại");
    },
  });
}

/** Upload image for Writing Task 1 illustration. Returns public URL. */
export async function uploadWritingImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await apiClient.post<{ url: string }>("/api/v1/upload/image", formData, {
    headers: { "Content-Type": false } as Record<string, unknown>,
  });
  return res.data.url;
}
