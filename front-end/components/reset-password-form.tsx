"use client";

import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ResetPasswordSchema } from "@/form-schemas/ResetPasswordSchema";
import { useResetPassword } from "@/hooks/features/use-auth-mutations";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function ResetPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  
  const { mutate: resetPassword, isPending: isLoading } = useResetPassword();

  const form = useForm<z.infer<typeof ResetPasswordSchema>>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof ResetPasswordSchema>) => {
    if (!token) {
        // Should handle missing token, maybe redirect or show error
        return;
    }
    
    try {
      await resetPassword({
          token,
          password: values.password
      });
    } catch (err) {
      // Error handled in hook via toast
    }
  };

  if (!token) {
      return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-4">Link không hợp lệ</h1>
                <p className="mb-4">Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.</p>
                <Link href="/forgot-password" className="text-primary hover:underline">
                    Yêu cầu link mới
                </Link>
            </div>
        </div>
      );
  }

  return (
    <div
      className={cn("grid grid-cols-1 md:grid-cols-2 gap-0 h-screen", className)}
      {...props}
    >
      {/* Left column with background image and logo */}
      <div className="relative hidden md:block w-full h-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=2073&auto=format&fit=crop"
          alt="Reset Password"
          fill
          className="object-cover transition-transform duration-1000 hover:scale-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-12 text-white">
          <h1 className="text-4xl font-bold mb-4">Engiunity</h1>
          <p className="text-lg opacity-90 max-w-md">
            Bảo mật tài khoản là ưu tiên hàng đầu của chúng tôi.
          </p>
        </div>
      </div>

      {/* Right column with form */}
      <div className="flex flex-col justify-center items-center bg-background p-6 md:p-12">
        <div className="w-full max-w-md flex flex-col gap-6">
          <CardHeader className="p-0">
            <CardTitle className="text-3xl font-bold tracking-tight">Đặt lại mật khẩu</CardTitle>
            <CardDescription className="text-base">
              Nhập mật khẩu mới cho tài khoản của bạn.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="password"
                  required
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Mật khẩu mới</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="••••••••" 
                          {...field} 
                          type="password" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:border-primary transition-all transition-colors"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="confirmPassword" required
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Xác nhận mật khẩu</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="••••••••" 
                          {...field} 
                          type="password" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:border-primary transition-all transition-colors"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-11 text-base font-semibold transition-all hover:scale-[1.01]" 
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Xác nhận thay đổi
                </Button>
                
                <div className="text-center text-sm">
                    <Link 
                        href="/log-in"
                        className="text-primary hover:underline font-medium"
                    >
                        Quay lại đăng nhập
                    </Link>
                </div>
              </form>
            </Form>
          </CardContent>
        </div>
      </div>
    </div>
  );
}
