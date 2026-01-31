"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (_hasHydrated) {
      if (!isAuthenticated) {
        router.push("/log-in");
      } else if (user?.role !== "ADMIN" && user?.role !== "SUPERADMIN") {
        router.push("/forbidden");
      }
    }
  }, [isAuthenticated, user, router, _hasHydrated]);

  if (!_hasHydrated || !isAuthenticated || (user?.role !== "ADMIN" && user?.role !== "SUPERADMIN")) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
};

export const UserRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (_hasHydrated) {
      if (!isAuthenticated) {
        router.push("/log-in");
      } else if (user?.role === "ADMIN" || user?.role === "SUPERADMIN") {
        router.push("/forbidden");
      }
    }
  }, [isAuthenticated, user, router, _hasHydrated]);

  if (!_hasHydrated || !isAuthenticated || user?.role === "ADMIN" || user?.role === "SUPERADMIN") {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
};
