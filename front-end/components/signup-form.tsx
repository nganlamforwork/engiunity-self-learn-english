"use client";

import { AuthThumbnail } from "@/components/auth-thumbnail";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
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
  const { setTheme } = useTheme();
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
      const { name, email, password } = values;
      await signup({ name, email, password });
    } catch (err) {
      // Error handled in hook
    }
  };

  return (
    <div
      className={cn("grid grid-cols-1 md:grid-cols-2 gap-0 h-screen overflow-hidden bg-background", className)}
      {...props}
    >
      <AuthThumbnail 
        subtitle="Tham gia ngay"
        description="Khởi đầu hành trình làm chủ tiếng Anh cùng trợ lý AI cá nhân hóa hoàn toàn miễn phí."
        tags={["#AIFirst", "#Community"]}
      />

      {/* Right column with signup form */}
      <div className="relative flex flex-col items-center bg-background p-6 md:p-12 overflow-y-auto">
        {/* Header with Back Button and Theme Toggle */}
        <div className="absolute top-8 left-0 right-0 px-8 flex items-center justify-between w-full">
          <Link 
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Quay lại trang chủ</span>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Thay đổi giao diện</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>Sáng</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>Tối</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>Hệ thống</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="w-full max-w-md my-auto flex flex-col gap-6 py-12 md:py-8">
          <CardHeader className="p-0 space-y-2">
            <CardTitle className="text-4xl font-bold tracking-tight">Tạo tài khoản</CardTitle>
            <CardDescription className="text-base">
              Bắt đầu hành trình học tập cá nhân hóa cùng Engiunity.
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
                      <FormLabel className="text-sm font-semibold mb-1 block">Họ và tên</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Nguyễn Văn A" 
                          {...field} 
                          className="h-11 px-4 border-input dark:border-border/40 focus:ring-2 focus:ring-primary/20 transition-all"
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
                      <FormLabel className="text-sm font-semibold mb-1 block">Email</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="name@example.com" 
                          {...field} 
                          type="email" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:ring-2 focus:ring-primary/20 transition-all"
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
                      <FormLabel className="text-sm font-semibold mb-1 block">Mật khẩu</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="••••••••" 
                          {...field} 
                          type="password" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:ring-2 focus:ring-primary/20 transition-all"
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
                      <FormLabel className="text-sm font-semibold mb-1 block">Xác nhận mật khẩu</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="••••••••" 
                          {...field} 
                          type="password" 
                          className="h-11 px-4 border-input dark:border-border/40 focus:ring-2 focus:ring-primary/20 transition-all"
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold transition-all active:scale-[0.98] shadow-lg shadow-primary/20 mt-2" 
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Đăng ký
                </Button>
                
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/60 dark:border-border/40" />
                  </div>
                  <div className="relative flex justify-center text-sm uppercase font-semibold">
                    <span className="bg-card px-4 text-muted-foreground leading-none">
                      Hoặc tiếp tục với
                    </span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full h-11 hover:bg-accent border-border/40 font-semibold transition-all"
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    const backendUrl = process.env.NEXT_PUBLIC_BE_URL || "http://localhost:8080";
                    window.open(`${backendUrl}/oauth2/authorization/google`, "_blank");
                  }}
                >
                  <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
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
                  <span>Google</span>
                </Button>
              </form>
            </Form>
          </CardContent>
          <div className="text-center text-sm">
            <span className="text-muted-foreground mr-1">Đã có tài khoản?</span>
            <Link
              href="/log-in"
              className="font-bold text-primary hover:text-primary/80 transition-colors"
            >
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
