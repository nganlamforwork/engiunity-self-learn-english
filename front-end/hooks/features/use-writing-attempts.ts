"use client";

import { writingAttemptService } from "@/lib/services/writing-attempt-service";
import { CreateWritingExampleRequest, WritingAttemptStartRequest, WritingAttemptSubmitRequest } from "@/types/writing";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { writingKeys } from "./use-writing-tasks";

export const attemptKeys = {
  all: ["writing-attempts"] as const,
  detail: (id: string) => [...attemptKeys.all, "detail", id] as const,
  byTask: (taskId: string) => [...attemptKeys.all, "task", taskId] as const,
  active: () => [...attemptKeys.all, "active"] as const,
};

/**
 * Hook to create a new writing attempt.
 */
export function useCreateWritingAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: WritingAttemptStartRequest) => writingAttemptService.createAttempt(body),
    onSuccess: (data) => {
      queryClient.setQueryData(attemptKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: attemptKeys.all });
      queryClient.invalidateQueries({ queryKey: writingKeys.all });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Không thể khởi tạo lượt làm bài");
    }
  });
}

/**
 * Hook to start the timer for an existing writing attempt.
 */
export function useBeginWritingAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => writingAttemptService.startAttempt(id),
    onSuccess: (data) => {
      queryClient.setQueryData(attemptKeys.detail(data.id), data);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Không thể bắt đầu giờ làm bài");
    }
  });
}

/**
 * Hook to submit a writing attempt.
 */
export function useSubmitWritingAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: WritingAttemptSubmitRequest }) => 
      writingAttemptService.submitAttempt(id, body),
    onSuccess: (data) => {
      toast.success("Nộp bài thành công!");
      queryClient.setQueryData(attemptKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: attemptKeys.all });
      queryClient.invalidateQueries({ queryKey: writingKeys.all });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Nộp bài thất bại");
    }
  });
}

/**
 * Hook to abandon a writing attempt.
 */
export function useAbandonWritingAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => writingAttemptService.abandonAttempt(id),
    onSuccess: (data) => {
      toast.info("Đã hủy lượt làm bài");
      queryClient.setQueryData(attemptKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: attemptKeys.all });
      queryClient.invalidateQueries({ queryKey: writingKeys.all });
    }
  });
}

/**
 * Hook to request AI grading for a submitted attempt.
 */
export function useGradeWritingAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => writingAttemptService.gradeAttempt(id),
    onSuccess: (data) => {
      if (data) {
        toast.success("Chấm điểm thành công!");
        queryClient.setQueryData(attemptKeys.detail(data.id), data);
        queryClient.invalidateQueries({ queryKey: attemptKeys.all });
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Chấm điểm thất bại");
    }
  });
}

/**
 * Hook to request AI refined example responses for an attempt.
 */
export function useRefineSample() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreateWritingExampleRequest }) => 
      writingAttemptService.refineSample(id, body),
    onSuccess: (data) => {
      if (data) {
        toast.success("Đã làm mới bài mẫu AI");
        queryClient.setQueryData(attemptKeys.detail(data.id), data);
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Làm mới bài mẫu thất bại");
    }
  });
}


/**
 * Hook to fetch a single writing attempt.
 */
export function useWritingAttempt(id: string | null) {
  return useQuery({
    queryKey: attemptKeys.detail(id ?? ""),
    queryFn: () => writingAttemptService.getAttempt(id!),
    enabled: !!id,
  });
}

/**
 * Hook to fetch attempts history for a specific task using infinite query.
 * Page size defaults to 5.
 */
export function useAttemptsByTask(taskId: string | null) {
  return useInfiniteQuery({
    queryKey: attemptKeys.byTask(taskId ?? ""),
    queryFn: ({ pageParam = 0 }) => writingAttemptService.getAttemptsByTaskId(taskId!, pageParam as number, 3),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.last) return undefined;
      return lastPage.number + 1;
    },
    enabled: !!taskId,
  });
}

/**
 * Hook to fetch the current active writing attempt (if any).
 */
export function useActiveWritingAttempt(taskId?: string) {
  return useQuery({
    queryKey: taskId ? [...attemptKeys.active(), taskId] : attemptKeys.active(),
    queryFn: () => writingAttemptService.getActiveAttempt(taskId),
    staleTime: 1000 * 30, // 30 seconds
  });
}
