import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import { 
  AdminCreateUserRequest, 
  AdminUpdateUserRequest, 
  AdminListUsersParams 
} from '@/types/admin';

export const useAdmin = () => {
  const [isLoading, setIsLoading] = useState(false);

  const listUsers = useCallback(async (params?: AdminListUsersParams) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/admin/users', { params });
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể lấy danh sách người dùng');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createUser = async (data: AdminCreateUserRequest) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/admin/users', data);
      toast.success('Tạo người dùng thành công!');
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Tạo người dùng thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (id: number, data: AdminUpdateUserRequest) => {
    setIsLoading(true);
    try {
      const response = await apiClient.put(`/admin/users/${id}`, data);
      toast.success('Cập nhật người dùng thành công!');
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    setIsLoading(true);
    try {
      await apiClient.delete(`/admin/users/${id}`);
      toast.success('Xóa người dùng thành công');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xóa người dùng thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getUser = async (id: number) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/admin/users/${id}`);
      return response.data.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể lấy thông tin người dùng');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    listUsers,
    createUser,
    updateUser,
    deleteUser,
    getUser,
  };
};
