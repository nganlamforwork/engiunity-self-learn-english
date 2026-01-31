import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';

// Query Keys
export const userKeys = {
  all: ['users'] as const,
  profile: (id: number) => [...userKeys.all, 'profile', id] as const,
};

// Hooks
export const useUserProfile = (id: number) => {
  return useQuery({
    queryKey: userKeys.profile(id),
    queryFn: async () => {
      const response = await apiClient.get(`/users/${id}/profile`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuthStore();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await apiClient.put(`/users/${id}`, data);
      return response.data.data;
    },
    onSuccess: (data, variables) => {
      toast.success('Cập nhật thông tin thành công!');
      
      queryClient.invalidateQueries({ queryKey: userKeys.profile(variables.id) });
      
      // Update auth store if updating own profile
      if (user?.id === variables.id) {
        updateUser(data);
      }
    },
    onError: () => {
      toast.error('Cập nhật thất bại');
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiClient.post(`/users/${id}/change-password`, data);
    },
    onSuccess: () => {
      toast.success('Đổi mật khẩu thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại');
    },
  });
};
