/**
 * @file use-admin-writing-tasks.ts
 * @module hooks/features
 * 
 * Hooks for admin writing task management.
 * Service logic is separated in @/lib/services/admin-writing-service.
 */

import { adminWritingService, type AdminWritingListParams } from "@/lib/services/admin-writing-service";
import type {
    AdminCreateWritingTaskRequest,
    AdminUpdateWritingTaskRequest,
} from "@/types/writing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// --- Query Keys ---

export const adminWritingKeys = {
  all: ["admin", "writing-tasks"] as const,
  lists: () => [...adminWritingKeys.all, "list"] as const,
  list: (params: AdminWritingListParams) => [...adminWritingKeys.lists(), params] as const,
  detail: (id: string) => [...adminWritingKeys.all, "detail", id] as const,
};

// Re-export for convenience
export type { AdminWritingListParams } from "@/lib/services/admin-writing-service";

// --- Query Hooks ---

/**
 * Hook to fetch paginated writing tasks with filtering.
 */
export function useAdminWritingTasks(params?: AdminWritingListParams) {
  return useQuery({
    queryKey: adminWritingKeys.list(params ?? {}),
    queryFn: () => adminWritingService.listTasks(params),
  });
}

/**
 * Hook to fetch a single writing task by ID.
 */
export function useAdminWritingTask(id: string | null) {
  return useQuery({
    queryKey: adminWritingKeys.detail(id ?? ""),
    queryFn: () => adminWritingService.getTask(id!),
    enabled: !!id,
  });
}

// --- Mutation Hooks ---

export type CreateWritingTaskInput =
  | { type: "json"; body: AdminCreateWritingTaskRequest }
  | { type: "multipart"; formData: FormData };

/**
 * Hook for creating a new writing task.
 */
export function useCreateWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateWritingTaskInput) => {
      if (input.type === "multipart") {
        return adminWritingService.createTaskWithFile(input.formData);
      }
      return adminWritingService.createTask(input.body);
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

/**
 * Hook for updating writing task metadata (full edit).
 */
export function useUpdateWritingTaskMetadata() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: AdminUpdateWritingTaskRequest;
    }) => adminWritingService.updateTask(id, body),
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

/**
 * Hook for deleting a writing task.
 */
export function useDeleteWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => adminWritingService.deleteTask(id),
    onSuccess: () => {
      toast.success("Đã xóa đề thi");
      queryClient.invalidateQueries({ queryKey: adminWritingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Xóa thất bại");
    },
  });
}

/**
 * Hook for batch deleting writing tasks.
 */
export function useBatchDeleteWritingTasks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => adminWritingService.batchDeleteTasks(ids),
    onSuccess: (_, ids) => {
      toast.success(`Đã xóa thành công ${ids.length} đề thi`);
      queryClient.invalidateQueries({ queryKey: adminWritingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Xóa hàng loạt thất bại");
    },
  });
}

