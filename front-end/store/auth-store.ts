import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt?: string;
  profile?: {
    bio?: string;
    dob?: string;
    phone?: string;
    addresses?: string;
    avatarUrl?: string;
    preferences?: {
      theme?: 'light' | 'dark';
      [key: string]: any;
    };
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  clearAuth: () => void;
  setAccessToken: (accessToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken) => 
        set({ user, accessToken, isAuthenticated: true }),
      updateUser: (userData) => 
        set((state) => ({ 
          user: state.user ? { ...state.user, ...userData } : null 
        })),
      clearAuth: () => 
        set({ user: null, accessToken: null, isAuthenticated: false }),
      setAccessToken: (accessToken) => 
        set({ accessToken, isAuthenticated: !!accessToken }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
