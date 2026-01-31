import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';

export const useAuth = () => {
  const router = useRouter();
  const { setAuth, clearAuth, user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const login = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/auth/login', data);
      const { accessToken } = response.data;
      
      // After login, get user info
      const userResponse = await apiClient.get('/auth/me', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      
      setAuth(userResponse.data, accessToken);
      toast.success('Đăng nhập thành công!');
      
      if (userResponse.data.role === 'ADMIN' || userResponse.data.role === 'SUPERADMIN') {
        router.push('/admin');
      } else {
        router.push('/learning/overview');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đăng nhập thất bại');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (data: any) => {
    setIsLoading(true);
    try {
      await apiClient.post('/users', data);
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      router.push('/log-in');
    } catch (error: any) {
      const errorData = error.response?.data;
      if (typeof errorData === 'object' && errorData !== null) {
        // Handle field validation errors from backend
        Object.keys(errorData).forEach((key) => {
          toast.error(`${key}: ${errorData[key]}`);
        });
      } else {
        toast.error(error.response?.data?.message || 'Đăng ký thất bại');
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearAuth();
    router.push('/log-in');
    toast.success('Đã đăng xuất');
  };

  return {
    login,
    signup,
    logout,
    isLoading,
    user,
    isAuthenticated,
  };
};
