import { z } from "zod";

export const ForgotPasswordSchema = z.object({
  email: z.string().email({ message: "Email không hợp lệ" }),
});

export const ResetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, { message: "Mật khẩu phải có ít nhất 6 ký tự" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });
