import { ResetPasswordForm } from "@/components/reset-password-form";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu | Engiunity",
  description: "Đặt lại mật khẩu cho tài khoản Engiunity của bạn.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
        <div className="flex items-center justify-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    }>
        <ResetPasswordForm />
    </Suspense>
  );
}
