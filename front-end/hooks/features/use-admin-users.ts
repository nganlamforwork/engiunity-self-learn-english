import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import { 
  AdminCreateUserRequest, 
  AdminUpdateUserRequest, 
  AdminListUsersParams 
} from '@/types/admin';

// Query Keys
export const adminKeys = {
  all: ['admin'] as const,
  users: () => [...adminKeys.all, 'users'] as const,
  user: (id: number) => [...adminKeys.users(), id] as const,
};

// Fetcher Functions
const fetchUsers = async (params?: AdminListUsersParams) => {
  const response = await apiClient.get('/admin/users', { params });
  return response.data;
};

const fetchUser = async (id: number) => {
  const response = await apiClient.get(`/admin/users/${id}`);
  return response.data.data;
};

// Hooks
export const useAdminUsers = (params?: AdminListUsersParams) => {
  return useQuery({
    queryKey: [...adminKeys.users(), params],
    queryFn: () => fetchUsers(params),
  });
};

export const useAdminUser = (id: number) => {
  return useQuery({
    queryKey: adminKeys.user(id),
    queryFn: () => fetchUser(id),
    enabled: !!id,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AdminCreateUserRequest) => {
      const response = await apiClient.post('/admin/users', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Tạo người dùng thành công!');
      // Invalidate list to refetch
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Tạo người dùng thất bại');
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: AdminUpdateUserRequest }) => {
      const response = await apiClient.put(`/admin/users/${id}`, data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success('Cập nhật người dùng thành công!');
      // Invalidate list and specific user detail
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
      if (data?.id) {
        queryClient.invalidateQueries({ queryKey: adminKeys.user(data.id) });
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại');
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/admin/users/${id}`);
    },
    onSuccess: () => {
      toast.success('Xóa người dùng thành công');
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Xóa người dùng thất bại');
    },
  });
};
