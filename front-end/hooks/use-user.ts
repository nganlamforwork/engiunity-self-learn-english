import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

export const useUser = () => {
  const { user, updateUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const getProfile = useCallback(async (id: number) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/users/${id}/profile`);
      return response.data.data;
    } catch (error: any) {
      toast.error('Không thể lấy thông tin profile');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProfile = async (id: number, data: any) => {
    setIsLoading(true);
    try {
      const response = await apiClient.put(`/users/${id}`, data);
      
      // Only update local auth state if updating own profile
      if (user?.id === id) {
        updateUser(response.data.data);
      }
      
      toast.success('Cập nhật thông tin thành công!');
      return response.data.data;
    } catch (error: any) {
      toast.error('Cập nhật thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (id: number, data: any) => {
    setIsLoading(true);
    try {
      await apiClient.post(`/users/${id}/change-password`, data);
      toast.success('Đổi mật khẩu thành công!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const listUsers = async (params?: { sort?: string }) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/users', { params });
      return response.data.data;
    } catch (error: any) {
      toast.error('Không thể lấy danh sách người dùng');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    setIsLoading(true);
    try {
      await apiClient.delete(`/users/${id}`);
      toast.success('Xóa người dùng thành công');
    } catch (error: any) {
      toast.error('Xóa người dùng thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    getProfile,
    updateProfile,
    changePassword,
    listUsers,
    deleteUser,
    user,
  };
};
