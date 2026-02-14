"use client";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { toast } from "sonner";

function OAuth2CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();

  useEffect(() => {
    const accessToken = searchParams.get("token");

    if (accessToken) {
      const fetchUserInfo = async () => {
        try {
          const userResponse = await apiClient.get("/auth/me", {
            headers: { Authorization: `Bearer ${accessToken}` },
          });

          setAuth(userResponse.data, accessToken);
          toast.success("Đăng nhập bằng Google thành công!");

          // Notify opener if this was opened in a new tab/popup
          if (window.opener) {
            window.opener.postMessage({ type: "OAUTH_SUCCESS", token: accessToken }, window.location.origin);
          }

          if (
            userResponse.data.role === "ADMIN" ||
            userResponse.data.role === "SUPERADMIN"
          ) {
            router.push("/admin");
          } else {
            router.push("/learning/overview");
          }
        } catch (error) {
          console.error("Failed to fetch user info:", error);
          toast.error("Lỗi khi đồng bộ thông tin tài khoản.");
          router.push("/log-in");
        }
      };

      fetchUserInfo();
    } else {
      // Small delay to ensure message is only shown if it's not a temporary state
      const timeoutId = setTimeout(() => {
        toast.error("Không tìm thấy thông tin đăng nhập.");
        router.push("/log-in");
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [searchParams, router, setAuth]);

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-muted-foreground animate-pulse">
        Đang xử lý đăng nhập...
      </p>
    </div>
  );
}

export default function OAuth2Callback() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">
          Đang tải...
        </p>
      </div>
    }>
      <OAuth2CallbackContent />
    </Suspense>
  );
}
