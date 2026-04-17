import { apiClient, type ApiErrorResponse } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

// Types
export interface AIKey {
  id: string;
  label: string;
  encryptedKey: string;
  iv: string;
  priority: number;
  valid: boolean;
  lastValidated: number;
  lastUsed: number | null;
  lastSynced: number | null;
  createdAt: number;
  availableModels?: AIModel[];
}

export interface AIModel {
  providerType: string;
  name: string;
  version: string;
  displayName: string;
  description: string | null;
  inputTokenLimit: number;
  outputTokenLimit: number;
  supportedGenerationMethods: string[];
  temperature: number;
  topP: number;
  topK: number;
  maxTemperature: number;
  thinking: boolean;
}

export interface UsageLimitSetting {
  enabled: boolean;
  tokenLimit: number;
  alertThresholds: number[];
}

export interface UsageLimits {
  enabled: boolean;
  daily: UsageLimitSetting;
  monthly: UsageLimitSetting;
}

export interface AIConfig {
  id: string;
  userId: string;
  provider: string;
  apiKeys: AIKey[];
  selectionMode: 'smart_routing' | 'cheapest' | 'performance' | 'strict' | 'flexible';
  preferredModel: string | null;
  retryMode: 'first_only' | 'retry_in_order';
  usageLimits: UsageLimits;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface AIUsageSummary {
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCost: number;
  periodStart: string;
  periodEnd: string;
}

export interface AIUsageHistory {
  id: string;
  userId: string;
  keyId: string;
  provider: string;
  model: string;
  feature: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  status: 'success' | 'error' | 'invalid_key';
  errorCode: string | null;
  latency: number;
  timestamp: number;
  metadata: Record<string, string>;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// Query Keys
export const aiKeys = {
  all: ['ai'] as const,
  config: () => [...aiKeys.all, 'config'] as const,
  usage: (period: string) => [...aiKeys.all, 'usage', period] as const,
  history: (page: number, size: number) => [...aiKeys.all, 'history', page, size] as const,
};

// Hooks
export const useAIConfig = () => {
  return useQuery({
    queryKey: aiKeys.config(),
    queryFn: async () => {
      const response = await apiClient.get<AIConfig>('/api/v1/users/ai/config');
      return response.data;
    },
    // Don't throw error if not found (might not be setup yet)
    retry: false,
  });
};

export interface AIUsageFilters {
  feature?: string;
  status?: string;
  errorCode?: string;
  fromDate?: number;
  toDate?: number;
}

export const useAIUsageHistory = (page = 0, size = 20, filters: AIUsageFilters = {}) => {
  return useQuery({
    queryKey: [...aiKeys.history(page, size), filters],
    queryFn: async () => {
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
      );
      const response = await apiClient.get<PagedResponse<AIUsageHistory>>('/api/v1/users/ai/history', {
        params: { page, size, ...cleanFilters },
      });
      return response.data;
    },
  });
};

export const useAIUsage = (period = 'CURRENT_MONTH') => {
  return useQuery({
    queryKey: aiKeys.usage(period),
    queryFn: async () => {
      const response = await apiClient.get<AIUsageSummary>(`/api/v1/users/ai/usage?period=${period}`);
      return response.data;
    },
  });
};

export const useSetupAI = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ apiKey, label }: { apiKey: string; label?: string }) => {
      const response = await apiClient.post<AIConfig>('/api/v1/users/ai/setup', { apiKey, label });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Thiết lập AI thành công!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Thiết lập thất bại');
    },
  });
};

export const useAddAIKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ apiKey, label }: { apiKey: string; label?: string }) => {
      const response = await apiClient.post<AIConfig>('/api/v1/users/ai/keys', { apiKey, label });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã thêm API Key!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Thêm key thất bại');
    },
  });
};

export const useUpdateAIKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ keyId, label, priority }: { keyId: string; label?: string; priority?: number }) => {
      const response = await apiClient.put<AIConfig>(`/api/v1/users/ai/keys/${keyId}`, { label, priority });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật API Key!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
  });
};

export const useDeleteAIKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (keyId: string): Promise<void> => {
      await apiClient.delete(`/api/v1/users/ai/keys/${keyId}`);
    },
    onSuccess: () => {
      toast.success('Đã xóa API Key');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
  });
};

export const useRearrangeAIKeys = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderedKeyIds: string[]) => {
      const response = await apiClient.post<AIConfig>('/api/v1/users/ai/keys/rearrange', { orderedKeyIds });
      return response.data;
    },
    onSuccess: () => {
      // toast.success('Đã cập nhật thứ tự ưu tiên!'); // Optional: toast might be too noisy for drag-drop
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: () => {
        toast.error('Lỗi khi cập nhật thứ tự Key');
    }
  });
};

export interface AIPreferencesRequest {
  selectionMode?: string;
  preferredModel?: string | null;
  retryMode?: string;
}

export interface AIUsageLimitsRequest {
  enabled?: boolean;
  daily?: {
    enabled?: boolean;
    tokenLimit?: number;
    alertThresholds?: number[];
  };
  monthly?: {
    enabled?: boolean;
    tokenLimit?: number;
    alertThresholds?: number[];
  };
}

export const useUpdateAIPreferences = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (preferences: AIPreferencesRequest) => {
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/preferences', preferences);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật cấu hình AI!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Cập nhật cấu hình thất bại');
    },
  });
};

export interface FeatureModelConfig {
  recommendedModel: string;
  allowedModels: string[];
}

export const useFeatureModelConfig = (feature: string) => {
  return useQuery({
    queryKey: [...aiKeys.all, 'feature-config', feature] as const,
    queryFn: async () => {
      const response = await apiClient.get<FeatureModelConfig>(`/api/v1/ai/suggest?feature=${feature}`);
      return response.data;
    },
    enabled: !!feature,
  });
};

export const useSyncAIKeyModels = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (keyId: string) => {
      const response = await apiClient.post<AIConfig>(`/api/v1/users/ai/keys/${keyId}/sync`);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật danh sách model mới nhất!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Không thể đồng bộ models');
    },
  });
};
export const useSyncAllAIKeys = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<AIConfig>('/api/v1/users/ai/keys/sync-all');
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã đồng bộ tất cả API Keys!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Lỗi khi đồng bộ tất cả');
    },
  });
};
export const useUpdateAIUsageLimits = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (limits: AIUsageLimitsRequest) => {
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/usage-limits', limits);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật hạn mức sử dụng!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      toast.error(error.response?.data?.message || 'Cập nhật hạn mức thất bại');
    },
  });
};
