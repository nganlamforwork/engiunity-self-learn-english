"use client";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Hook to restore session on mount
const useSessionRestoration = () => {
  const { accessToken, setAccessToken, clearAuth, _hasHydrated } = useAuthStore();
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      if (_hasHydrated) {
        if (!accessToken) {
          try {
            // Attempt silent refresh
            const { data } = await apiClient.post("/auth/refresh");
            setAccessToken(data.accessToken);
          } catch (error) {
            // Refresh failed, clear auth
            clearAuth();
          }
        }
        setIsRestoring(false);
      }
    };

    restoreSession();
  }, [_hasHydrated, accessToken, setAccessToken, clearAuth]);

  return { isRestoring, _hasHydrated };
};

export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuthStore();
  const { isRestoring, _hasHydrated } = useSessionRestoration();
  const router = useRouter();

  useEffect(() => {
    if (!isRestoring && _hasHydrated) {
      if (!isAuthenticated) {
        router.push("/log-in");
      } else if (user?.role !== "ADMIN" && user?.role !== "SUPERADMIN") {
        router.push("/forbidden");
      }
    }
  }, [isRestoring, isAuthenticated, user, router, _hasHydrated]);

  if (isRestoring || !_hasHydrated || !isAuthenticated || (user?.role !== "ADMIN" && user?.role !== "SUPERADMIN")) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
};

export const UserRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuthStore();
  const { isRestoring, _hasHydrated } = useSessionRestoration();
  const router = useRouter();

  useEffect(() => {
    if (!isRestoring && _hasHydrated) {
      if (!isAuthenticated) {
        router.push("/log-in");
      } else if (user?.role === "ADMIN" || user?.role === "SUPERADMIN") {
        router.push("/forbidden");
      }
    }
  }, [isRestoring, isAuthenticated, user, router, _hasHydrated]);

  if (isRestoring || !_hasHydrated || !isAuthenticated || user?.role === "ADMIN" || user?.role === "SUPERADMIN") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
};
