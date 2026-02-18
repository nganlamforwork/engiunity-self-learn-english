/**
 * @file use-speaking-sessions.ts
 * @module hooks/features
 * 
 * ARCHITECTURAL NOTE:
 * This consolidated hook file manages the entire lifecycle of Speaking Simulation sessions,
 * mirroring the pattern used in the vocabulary section. It handles:
 * 1. Session management (list, detail, search, archive, clone, delete)
 * 2. AI operations (question generation)
 * 3. Execution-phase logic (part details, progressive response saves, grading)
 * 4. Data export (CSV)
 * 
 * By centralizing these hooks, we ensure consistent query key management and a unified 
 * interface for all speaking simulation features.
 */

import { speakingSimulationService } from '@/lib/services/speaking-simulation-service';
import { normalizeString } from '@/lib/utils';
import {
    CreateSpeakingSimulationSessionRequest,
    GenerateExampleResponseRequest,
    QuestionGenerationRequest,
    QuestionGenerationResponse,
    SpeakingSimulationSession,
    SpeakingSimulationSessionFilter,
    SubmitPartRequest,
    SubmitResponseRequest,
    UpdateSessionMetadataRequest
} from '@/types/speaking-simulation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { format } from 'date-fns';
import { useState } from 'react';
import { toast } from 'sonner';

// --- Query Keys ---

export const speakingKeys = {
  all: ['simulationSessions'] as const,
  lists: () => [...speakingKeys.all, 'list'] as const,
  list: (filter: SpeakingSimulationSessionFilter, page: number, size: number) => 
    [...speakingKeys.lists(), { filter, page, size }] as const,
  details: () => [...speakingKeys.all, 'detail'] as const,
  detail: (id: string) => [...speakingKeys.details(), id] as const,
  parts: (id: string) => [...speakingKeys.detail(id), 'parts'] as const,
  part: (id: string, partNumber: number) => [...speakingKeys.parts(id), partNumber] as const,
  summaries: () => [...speakingKeys.all, 'summary'] as const,
  summary: (id: string) => [...speakingKeys.summaries(), id] as const,
};

// --- Session Management Hooks ---

/**
 * Hook to fetch paginated simulation sessions with filtering.
 */
export function useSimulationSessions(
  filter: SpeakingSimulationSessionFilter,
  page: number,
  size: number = 12
) {
  return useQuery({
    queryKey: speakingKeys.list(filter, page, size),
    queryFn: () => speakingSimulationService.searchSessions(filter, page, size),
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook to fetch a specific simulation session detail.
 */
export function useSimulationSession(sessionId: string) {
  return useQuery({
    queryKey: speakingKeys.detail(sessionId),
    queryFn: () => speakingSimulationService.getSessionDetails(sessionId),
    enabled: !!sessionId,
  });
}

/**
 * Hook for creating a new speaking simulation session
 */
export function useCreateSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, CreateSpeakingSimulationSessionRequest>({
    mutationFn: (request) => speakingSimulationService.createSession(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      toast.success('Session Created', {
        description: 'Your speaking simulation session has been created successfully.',
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create session';
      toast.error('Creation Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook for archiving a session
 */
export function useArchiveSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, string>({
    mutationFn: (id) => speakingSimulationService.archiveSession(id),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: speakingKeys.detail(id) });
      toast.success('Session Archived');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Không thể lưu trữ phiên. Vui lòng thử lại.';
      toast.error(message);
    }
  });
}

/**
 * Hook for unarchiving a session
 */
export function useUnarchiveSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, string>({
    mutationFn: (id) => speakingSimulationService.unarchiveSession(id),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: speakingKeys.detail(id) });
      toast.success('Session Unarchived');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Không thể khôi phục phiên. Vui lòng thử lại.';
      toast.error(message);
    }
  });
}

/**
 * Hook for cloning a session
 */
export function useCloneSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, { id: string; request: { name: string; gradingMode: string } }>({
    mutationFn: ({ id, request }) => speakingSimulationService.cloneSession(id, request.name, request.gradingMode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      toast.success('Session Cloned', {
        description: 'New session has been created from the existing one.',
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to clone session';
      toast.error('Clone Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook for updating session title and metadata (difficulty, source, notes)
 */
export function useUpdateSimulationSessionMetadata() {
  const queryClient = useQueryClient();

  return useMutation<
    SpeakingSimulationSession,
    Error,
    { id: string; request: UpdateSessionMetadataRequest }
  >({
    mutationFn: ({ id, request }) => speakingSimulationService.updateSessionMetadata(id, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: speakingKeys.detail(data.id) });
      toast.success('Đã cập nhật', {
        description: 'Thông tin phiên học đã được lưu.',
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Không thể cập nhật. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

/**
 * Hook for deleting a session
 */
export function useDeleteSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => speakingSimulationService.deleteSession(id),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
      queryClient.invalidateQueries({ queryKey: speakingKeys.detail(id) });
      toast.success('Session Deleted');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Không thể xóa phiên. Vui lòng thử lại.';
      toast.error(message);
    }
  });
}

// --- AI & Generation Hooks ---

/**
 * Hook for generating AI questions
 */
export function useGenerateQuestions() {
  return useMutation<QuestionGenerationResponse, Error, QuestionGenerationRequest>({
    mutationFn: (request) => speakingSimulationService.generateQuestions(request),
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to generate questions';
      toast.error('Generation Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook for generating AI example responses for a specific part
 */
export function useGenerateExampleResponses() {
  const queryClient = useQueryClient();

  return useMutation<
    SpeakingSimulationSession,
    Error,
    { sessionId: string; partNumber: number; request: GenerateExampleResponseRequest }
  >({
    mutationFn: ({ sessionId, partNumber, request }) =>
      speakingSimulationService.generateExampleResponses(sessionId, partNumber, request),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(variables.sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.part(variables.sessionId, variables.partNumber),
      });

      if (data.noticeMessage) {
        toast.info('Thông báo', {
          description: data.noticeMessage,
        });
      } else {
        toast.success('Generated Sample Answers', {
          description: 'New AI suggested responses have been added to this part.',
        });
      }
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to generate example responses';
      toast.error('Generation Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook for generating AI example responses for all parts (FINAL mode only)
 */
export function useGenerateAllExampleResponses() {
  const queryClient = useQueryClient();

  return useMutation<
    SpeakingSimulationSession,
    Error,
    { sessionId: string; request: GenerateExampleResponseRequest }
  >({
    mutationFn: ({ sessionId, request }) =>
      speakingSimulationService.generateAllExampleResponses(sessionId, request),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(variables.sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.parts(variables.sessionId),
      });

      if (data.noticeMessage) {
        toast.info('Thông báo', {
          description: data.noticeMessage,
        });
      } else {
        toast.success('Generated All Sample Answers', {
          description: 'AI suggested responses have been added to all parts.',
        });
      }
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to generate all example responses';
      toast.error('Generation Failed', {
        description: message,
      });
    },
  });
}

// --- Execution Phase Hooks ---

/**
 * Hook to fetch part details.
 */
export function usePartDetails(sessionId: string, partNumber: number) {
  return useQuery({
    queryKey: speakingKeys.part(sessionId, partNumber),
    queryFn: () => speakingSimulationService.getPartDetails(sessionId, partNumber),
    enabled: !!sessionId && !!partNumber,
  });
}

/**
 * Hook to submit an individual response (progressive save).
 */
export function useSubmitResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      request,
    }: {
      sessionId: string;
      request: SubmitResponseRequest;
    }) => speakingSimulationService.submitResponse(sessionId, request),
    onSuccess: (data, variables) => {
      // Invalidate session and part details
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(variables.sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.part(variables.sessionId, variables.request.partNumber),
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể lưu câu trả lời. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

/**
 * Hook to submit a part.
 */
export function useSubmitPart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      partNumber,
      request,
    }: {
      sessionId: string;
      partNumber: number;
      request: SubmitPartRequest;
    }) => speakingSimulationService.submitPart(sessionId, partNumber, request),
    onSuccess: (data, variables) => {
      // Invalidate session and part details
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(variables.sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.part(variables.sessionId, variables.partNumber),
      });
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể nộp bài. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

/**
 * Hook to submit and grade all (FINAL mode).
 */
export function useSubmitAndGradeAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => speakingSimulationService.submitAndGradeAll(sessionId),
    onSuccess: (data, sessionId) => {
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.parts(sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.summary(sessionId),
      });
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể nộp và chấm điểm tất cả. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

/**
 * Hook to grade a part manually (PER_PART mode).
 */
export function useGradePart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      partNumber,
    }: {
      sessionId: string;
      partNumber: number;
    }) => speakingSimulationService.gradePart(sessionId, partNumber),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: speakingKeys.detail(variables.sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: speakingKeys.part(variables.sessionId, variables.partNumber),
      });
      queryClient.invalidateQueries({ queryKey: speakingKeys.lists() });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể chấm điểm part này. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

/**
 * Hook to fetch session summary.
 */
export function useSessionSummary(sessionId: string) {
  return useQuery({
    queryKey: speakingKeys.summary(sessionId),
    queryFn: () => speakingSimulationService.getSessionSummary(sessionId),
    enabled: !!sessionId,
  });
}

// --- Utility Hooks ---

/**
 * Hook for exporting a session to CSV
 */
export function useExportSimulationSession() {
  const [isExporting, setIsExporting] = useState(false);

  const exportSession = async (session: SpeakingSimulationSession) => {
    setIsExporting(true);
    try {
      // 1. Fetch full details (which include fullContent)
      const fullSession = await speakingSimulationService.getSessionDetails(session.id);
      
      // 2. Generate CSV Blob
      const blob = speakingSimulationService.generateCsvBlob(fullSession);
      
      if (!blob) {
        toast.error("Không tìm thấy nội dung để xuất CSV.");
        return;
      }

      // 3. Trigger download
      const sessionName = fullSession.name || "speaking-session";
      const dateSuffix = format(new Date(), 'ddMMyy');
      const filename = `${normalizeString(sessionName)}_${dateSuffix}.csv`;

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success(`Đã xuất file: ${filename}`);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Có lỗi xảy ra khi xuất dữ liệu.");
    } finally {
      setIsExporting(false);
    }
  };

  return { exportSession, isExporting };
}
