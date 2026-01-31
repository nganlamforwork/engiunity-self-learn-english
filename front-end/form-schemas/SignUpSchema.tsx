import { z } from "zod";

export const SignUpSchema = z
  .object({
    name: z.string().min(1, { message: "Họ và tên là bắt buộc" }),
    email: z
      .string()
      .email("Địa chỉ email không hợp lệ")
      .min(1, { message: "Email là bắt buộc" }),
    password: z
      .string()
      .min(6, { message: "Mật khẩu phải có ít nhất 6 ký tự" })
      .max(50, { message: "Mật khẩu không được quá 50 ký tự" }),
    confirmPassword: z.string().min(6, { message: "Xác nhận mật khẩu là bắt buộc" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });
