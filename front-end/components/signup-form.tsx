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
import { SignUpSchema } from "@/form-schemas/SignUpSchema";
import { useSignup } from "@/hooks/features/use-auth-mutations";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function SignupForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const router = useRouter();
  const { mutate: signup, isPending: isLoading } = useSignup();

  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data?.type === "OAUTH_SUCCESS") {
        router.push("/learning/overview");
      }
    };

    window.addEventListener("message", handleOAuthMessage);
    return () => window.removeEventListener("message", handleOAuthMessage);
  }, [router]);
//   const signup = async (data: any) => {}; const isLoading = false;

  const form = useForm<z.infer<typeof SignUpSchema>>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof SignUpSchema>) => {
    try {
      // confirmPassword is only for frontend validation
      const { name, email, password } = values;
      await signup({ name, email, password });
    } catch (err) {
      // Error handled in hook
    }
  };

  return (
    <div
      className={cn("grid grid-cols-1 md:grid-cols-2 gap-0 h-screen", className)}
      {...props}
    >
      {/* Left column with background image and logo */}
      <div className="relative hidden md:block w-full h-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070&auto=format&fit=crop"
          alt="Community Learning"
          fill
          className="object-cover transition-transform duration-1000 hover:scale-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-12 text-white">
          <h1 className="text-4xl font-bold mb-4">Tham gia Engiunity</h1>
          <p className="text-lg opacity-90 max-w-md">
            Mở khóa tiềm năng tiếng Anh của bạn với sức mạnh của AI. Đăng ký tài khoản miễn phí ngay.
          </p>
        </div>
      </div>

      {/* Right column with signup form */}
      <div className="flex flex-col justify-center items-center bg-background p-6 md:p-12">
        <div className="w-full max-w-md flex flex-col gap-6">
          <CardHeader className="p-0">
            <CardTitle className="text-3xl font-bold tracking-tight">Tạo tài khoản</CardTitle>
            <CardDescription className="text-base">
              Bắt đầu hành trình học tập cá nhân hóa của bạn hôm nay.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control} required
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Họ và tên</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Nguyễn Văn A" 
                          {...field} 
                          className="h-11 px-4 border-input dark:border-border/40 focus:border-primary transition-all transition-colors"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control} required
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Email</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="name@example.com" 
                          {...field} 
                          type="email" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:border-primary transition-all transition-colors"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control} required
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Mật khẩu</FormLabel>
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
                  control={form.control} required
                  name="confirmPassword"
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
                  className="w-full h-11 text-base font-semibold transition-all hover:scale-[1.01] mt-2" 
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Đăng ký
                </Button>
                
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/60 dark:border-border/40" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Hoặc tiếp tục với
                    </span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full h-11 hover:bg-accent transition-all dark:border-border/40"
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    const backendUrl = process.env.NEXT_PUBLIC_BE_URL || "http://localhost:8080";
                    window.open(`${backendUrl}/oauth2/authorization/google`, "_blank");
                  }}
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Google
                </Button>
              </form>
            </Form>
          </CardContent>
          <div className="text-center text-sm text-muted-foreground">
            Đã có tài khoản?{" "}
            <Link
              href="/log-in"
              className="font-bold text-primary hover:underline underline-offset-4"
            >
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
