import { apiClient } from '@/lib/api-client';
import { SpeakingSimulationSession, SpeakingSimulationSessionFilter } from '@/types/speaking-simulation';
import { useQuery } from '@tanstack/react-query';

interface PaginatedResponse {
  content: SpeakingSimulationSession[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

async function fetchSimulationSessions(
  filter: SpeakingSimulationSessionFilter,
  page: number,
  size: number
): Promise<PaginatedResponse> {
  const response = await apiClient.post<PaginatedResponse>(
    `/api/v1/speaking/simulation/sessions/search?page=${page}&size=${size}`,
    filter
  );

  return response.data;
}

export function useSimulationSessions(
  filter: SpeakingSimulationSessionFilter,
  page: number,
  size: number = 12
) {
  return useQuery({
    queryKey: ['simulationSessions', filter, page, size],
    queryFn: () => fetchSimulationSessions(filter, page, size),
    staleTime: 30000, // 30 seconds
  });
}
