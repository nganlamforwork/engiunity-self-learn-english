"use client";

import { writingService, type WritingListParams } from "@/lib/services/writing-service";
import { AdminCreateWritingTaskRequest, AdminUpdateWritingTaskRequest, CreateWritingExampleRequest } from "@/types/writing";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const writingKeys = {
  all: ["writing-tasks"] as const,
  lists: () => [...writingKeys.all, "list"] as const,
  list: (params: WritingListParams) => [...writingKeys.lists(), params] as const,
  detail: (id: string) => [...writingKeys.all, "detail", id] as const,
  samples: (id: string) => [...writingKeys.detail(id), "samples"] as const,
};

/**
 * Hook to fetch paginated writing tasks for users.
 */
export function useWritingTasks(params: WritingListParams = {}) {
  return useQuery({
    queryKey: writingKeys.list(params),
    queryFn: () => writingService.listTasks(params),
  });
}

/**
 * Hook to fetch a single writing task by ID for users.
 */
export function useWritingTask(id: string | null) {
  return useQuery({
    queryKey: writingKeys.detail(id ?? ""),
    queryFn: () => writingService.getTask(id!),
    enabled: !!id,
  });
}

/**
 * Hook to fetch AI sample answers for a task.
 */
export function useWritingTaskSamples(id: string | null) {
  return useQuery({
    queryKey: writingKeys.samples(id ?? ""),
    queryFn: () => writingService.getSamples(id!),
    enabled: !!id,
  });
}

/**
 * Hook for users to create their own writing tasks.
 */
export function useCreateUserWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AdminCreateWritingTaskRequest | FormData) => writingService.createTask(body),
    onSuccess: () => {
      toast.success("Tạo đề thi cá nhân thành công");
      queryClient.invalidateQueries({ queryKey: writingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Tạo đề thất bại");
    }
  });
}

/**
 * Hook for users to update their own writing tasks.
 */
export function useUpdateUserWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: AdminUpdateWritingTaskRequest }) => 
      writingService.updateTask(id, body),
    onSuccess: (_, variables) => {
      toast.success("Cập nhật đề thi thành công");
      queryClient.invalidateQueries({ queryKey: writingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: writingKeys.detail(variables.id) });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Cập nhật đề thất bại");
    }
  });
}

/**
 * Hook to create a writing task using AI.
 */
export function useCreateAIWritingTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAIWritingTaskRequest) => writingService.createAITask(body),
    onSuccess: () => {
      toast.success("Đã tạo đề thi bằng AI thành công");
      queryClient.invalidateQueries({ queryKey: writingKeys.lists() });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Tạo đề bằng AI thất bại");
    }
  });
}

/**
 * Hook to request AI to create a new sample answer for a task.
 */
export function useCreateSampleAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreateWritingExampleRequest }) => 
      writingService.createSampleAnswer(id, body),
    onSuccess: (data, variables) => {
      toast.success("Đã tạo bài mẫu AI mới");
      queryClient.setQueryData(writingKeys.samples(variables.id), data);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Tạo bài mẫu thất bại");
    }
  });
}


import { CreateAIWritingTaskRequest } from "@/types/writing";
