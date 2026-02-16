import { apiClient } from '@/lib/api-client';
import {
  CreateSpeakingSimulationSessionRequest,
  QuestionGenerationRequest,
  QuestionGenerationResponse,
  SpeakingSimulationSession,
} from '@/types/speaking-simulation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// No local QUERY_KEY needed, using shared keys for consistency

/**
 * Hook for generating AI questions
 */
export function useGenerateQuestions() {
  return useMutation<QuestionGenerationResponse, Error, QuestionGenerationRequest>({
    mutationFn: async (request) => {
      const response = await apiClient.post<QuestionGenerationResponse>(
        '/api/v1/speaking/simulation/questions/generate',
        request
      );
      return response.data;
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to generate questions';
      toast.error('Generation Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook for creating a new speaking simulation session
 */
export function useCreateSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, CreateSpeakingSimulationSessionRequest>({
    mutationFn: async (request) => {
      const response = await apiClient.post<SpeakingSimulationSession>(
        '/api/v1/speaking/simulation/sessions',
        request
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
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
 * Hook for fetching a specific session detail
 */
export function useSimulationSession(id: string) {
  return useQuery({
    queryKey: ['simulationSession', id],
    queryFn: async () => {
      const response = await apiClient.get<SpeakingSimulationSession>(
        `/api/v1/speaking/simulation/sessions/${id}`
      );
      return response.data;
    },
    enabled: !!id,
  });
}

/**
 * Hook for archiving a session
 */
export function useArchiveSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, string>({
    mutationFn: async (id) => {
      const response = await apiClient.post<SpeakingSimulationSession>(
        `/api/v1/speaking/simulation/sessions/${id}/archive`
      );
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
      queryClient.invalidateQueries({ queryKey: ['simulationSession', id] });
      toast.success('Session Archived');
    },
  });
}

/**
 * Hook for unarchiving a session
 */
export function useUnarchiveSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, string>({
    mutationFn: async (id) => {
      const response = await apiClient.post<SpeakingSimulationSession>(
        `/api/v1/speaking/simulation/sessions/${id}/unarchive`
      );
      return response.data;
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
      queryClient.invalidateQueries({ queryKey: ['simulationSession', id] });
      toast.success('Session Unarchived');
    },
  });
}

/**
 * Hook for cloning a session
 */
export function useCloneSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<SpeakingSimulationSession, Error, { id: string; request: { name: string; gradingMode: string } }>({
    mutationFn: async ({ id, request }) => {
      const response = await apiClient.post<SpeakingSimulationSession>(
        `/api/v1/speaking/simulation/sessions/${id}/clone`,
        request
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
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
 * Hook for deleting a session
 */
export function useDeleteSimulationSession() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await apiClient.delete(`/api/v1/speaking/simulation/sessions/${id}`);
    },
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: ['simulationSessions'] });
      queryClient.invalidateQueries({ queryKey: ['simulationSession', id] });
      toast.success('Session Deleted');
    },
  });
}
