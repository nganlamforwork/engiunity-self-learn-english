import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';

// Types
export interface AIKey {
  id: string;
  label: string;
  encryptedKey: string;
  iv: string;
  priority: number;
  valid: boolean;
  createdAt: number;
  lastValidated: number;
  lastUsed: number | null;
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
  modelSelectionMode: 'smart_routing' | 'cheapest' | 'performance' | 'strict' | 'flexible';
  strictModeModel: string | null;
  retryMode: 'first_only' | 'retry_in_order';
  usageLimits: UsageLimits;
  createdAt: string;
  updatedAt: string;
  active: boolean;
}

export interface AIUsageSummary {
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCost: number;
  periodStart: string;
  periodEnd: string;
}

// Query Keys
export const aiKeys = {
  all: ['ai'] as const,
  config: () => [...aiKeys.all, 'config'] as const,
  usage: (period: string) => [...aiKeys.all, 'usage', period] as const,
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
    onError: (error: any) => {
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
    onError: (error: any) => {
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
    mutationFn: async (keyId: string) => {
      const response = await apiClient.delete<AIConfig>(`/api/v1/users/ai/keys/${keyId}`);
      return response.data;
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
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/keys/rearrange', { orderedKeyIds });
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

export const useUpdateModelSelection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ mode, strictModeModel }: { mode: string; strictModeModel?: string | null }) => {
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/model-selection', { mode, strictModeModel });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật chế độ chọn model!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
  });
};

export const useUpdateRetryMode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (retryMode: string) => {
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/retry-mode', { retryMode });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật chế độ thử lại!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
  });
};

export const useUpdateUsageLimits = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (limits: Partial<UsageLimits>) => {
      const response = await apiClient.put<AIConfig>('/api/v1/users/ai/limits', limits);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật hạn mức sử dụng!');
      queryClient.invalidateQueries({ queryKey: aiKeys.config() });
    },
  });
};
