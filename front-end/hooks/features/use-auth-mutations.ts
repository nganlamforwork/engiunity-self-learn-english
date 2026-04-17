import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
}

export const useLogin = () => {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await apiClient.post('/auth/login', data);
      return response.data;
    },
    onSuccess: async (data) => {
      const { accessToken } = data;
      
      // Get user info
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
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Đăng nhập thất bại');
    },
  });
};

export const useSignup = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: RegisterUserRequest) => {
      await apiClient.post('/users', data);
    },
    onSuccess: () => {
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      router.push('/log-in');
    },
    onError: (error: any) => {
      const errorData = error.response?.data;
      if (typeof errorData === 'object' && errorData !== null) {
        Object.keys(errorData).forEach((key) => {
          toast.error(`${key}: ${errorData[key]}`);
        });
      } else {
        toast.error(error.response?.data?.message || 'Đăng ký thất bại');
      }
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const { clearAuth } = useAuthStore();
  
  const logout = () => {
    clearAuth();
    router.push('/log-in');
    toast.success('Đã đăng xuất');
  };

  return { logout };
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (email: string) => {
      await apiClient.post('/auth/forgot-password', { email });
    },
    onSuccess: () => {
      toast.success('Link reset mật khẩu đã được gửi đến email của bạn.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    },
  });
};

export const useResetPassword = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      await apiClient.post('/auth/reset-password', data);
    },
    onSuccess: () => {
      toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập.');
      router.push('/log-in');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Token không hợp lệ hoặc đã hết hạn.');
    },
  });
};
