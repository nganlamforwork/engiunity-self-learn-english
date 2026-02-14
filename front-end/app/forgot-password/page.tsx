import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quên mật khẩu | Engiunity",
  description: "Khôi phục quyền truy cập vào tài khoản Engiunity của bạn.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
