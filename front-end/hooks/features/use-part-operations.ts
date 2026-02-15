import { apiClient } from '@/lib/api-client';
import {
  PartDetailsResponse,
  SpeakingSimulationSession,
  SubmitPartRequest,
} from '@/types/speaking-simulation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

// Fetch part details
async function fetchPartDetails(
  sessionId: string,
  partNumber: number
): Promise<PartDetailsResponse> {
  const response = await apiClient.get<PartDetailsResponse>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}`
  );
  return response.data;
}

export function usePartDetails(sessionId: string, partNumber: number) {
  return useQuery({
    queryKey: ['partDetails', sessionId, partNumber],
    queryFn: () => fetchPartDetails(sessionId, partNumber),
    enabled: !!sessionId && !!partNumber,
  });
}

// Submit individual response (progressive save)
async function submitResponse(
  sessionId: string,
  request: import('@/types/speaking-simulation').SubmitResponseRequest
): Promise<SpeakingSimulationSession> {
  const response = await apiClient.post<SpeakingSimulationSession>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/responses`,
    request
  );
  return response.data;
}

export function useSubmitResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      request,
    }: {
      sessionId: string;
      request: import('@/types/speaking-simulation').SubmitResponseRequest;
    }) => submitResponse(sessionId, request),
    onSuccess: (data, variables) => {
      // Invalidate session and part details
      queryClient.invalidateQueries({
        queryKey: ['simulationSession', variables.sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ['partDetails', variables.sessionId, variables.request.partNumber],
      });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể lưu câu trả lời. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

// Submit part
async function submitPart(
  sessionId: string,
  partNumber: number,
  request: SubmitPartRequest
): Promise<SpeakingSimulationSession> {
  const response = await apiClient.post<SpeakingSimulationSession>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}/submit`,
    request
  );
  return response.data;
}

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
    }) => submitPart(sessionId, partNumber, request),
    onSuccess: (data, variables) => {
      // Invalidate session and part details
      queryClient.invalidateQueries({
        queryKey: ['simulationSession', variables.sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ['partDetails', variables.sessionId, variables.partNumber],
      });
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể nộp bài. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

// Submit and grade all (FINAL mode)
async function submitAndGradeAll(
  sessionId: string
): Promise<SpeakingSimulationSession> {
  const response = await apiClient.post<SpeakingSimulationSession>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/submit-all`
  );
  return response.data;
}

export function useSubmitAndGradeAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => submitAndGradeAll(sessionId),
    onSuccess: (data, sessionId) => {
      queryClient.invalidateQueries({
        queryKey: ['simulationSession', sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ['partDetails', sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ['sessionSummary', sessionId],
      });
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể nộp và chấm điểm tất cả. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

// Grade part manually (PER_PART mode)
async function gradePart(
  sessionId: string,
  partNumber: number
): Promise<SpeakingSimulationSession> {
  const response = await apiClient.post<SpeakingSimulationSession>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/parts/${partNumber}/grade`
  );
  return response.data;
}

export function useGradePart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      partNumber,
    }: {
      sessionId: string;
      partNumber: number;
    }) => gradePart(sessionId, partNumber),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['simulationSession', variables.sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ['partDetails', variables.sessionId, variables.partNumber],
      });
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message || 'Không thể chấm điểm part này. Vui lòng thử lại.';
      toast.error(message);
    },
  });
}

// Fetch session summary
async function fetchSessionSummary(
  sessionId: string
): Promise<import('@/types/speaking-simulation').SessionSummaryResponse> {
  const response = await apiClient.get<import('@/types/speaking-simulation').SessionSummaryResponse>(
    `/api/v1/speaking/simulation/sessions/${sessionId}/summary`
  );
  return response.data;
}

export function useSessionSummary(sessionId: string) {
  return useQuery({
    queryKey: ['sessionSummary', sessionId],
    queryFn: () => fetchSessionSummary(sessionId),
    enabled: !!sessionId,
  });
}
