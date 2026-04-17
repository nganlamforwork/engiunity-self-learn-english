import { useAuthStore } from '@/store/auth-store';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_BE_URL || 'http://localhost:8080';

/** Shape of error bodies returned by the Spring GlobalExceptionHandler */
export interface ApiErrorResponse {
  message: string;
  code: string;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding Bearer token
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    // FormData: remove Content-Type so the browser sets multipart/form-data with the correct boundary.
    // In Axios 1.x, config.headers is an AxiosHeaders instance; must use .delete() not the JS delete operator.
    if (config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401 and refreshing token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If the error is 401 and not a retry yet and not an auth request
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh the token
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data;
        
        // Update the store
        useAuthStore.getState().setAccessToken(accessToken);

        // Update the original request header and retry
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear auth and likely redirect to login
        useAuthStore.getState().clearAuth();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/log-in')) {
          window.location.href = '/log-in';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
