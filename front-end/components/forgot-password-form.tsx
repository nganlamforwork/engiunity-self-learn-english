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
import { ForgotPasswordSchema } from "@/form-schemas/ResetPasswordSchema";
import { useForgotPassword } from "@/hooks/features/use-auth-mutations";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { mutate: forgotPassword, isPending: isLoading } = useForgotPassword();

  const form = useForm<z.infer<typeof ForgotPasswordSchema>>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof ForgotPasswordSchema>) => {
    try {
      await forgotPassword(values.email);
    } catch (err) {
      // Error handled in hook via toast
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
          src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop"
          alt="Forgot Password"
          fill
          className="object-cover transition-transform duration-1000 hover:scale-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-12 text-white">
          <h1 className="text-4xl font-bold mb-4">Engiunity</h1>
          <p className="text-lg opacity-90 max-w-md">
            Khôi phục quyền truy cập vào tài khoản của bạn.
          </p>
        </div>
      </div>

      {/* Right column with form */}
      <div className="flex flex-col justify-center items-center bg-background p-6 md:p-12">
        <div className="w-full max-w-md flex flex-col gap-6">
          <CardHeader className="p-0">
            <CardTitle className="text-3xl font-bold tracking-tight">Quên mật khẩu?</CardTitle>
            <CardDescription className="text-base">
              Nhập email của bạn và chúng tôi sẽ gửi link để đặt lại mật khẩu.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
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
                <Button 
                  type="submit" 
                  className="w-full h-11 text-base font-semibold transition-all hover:scale-[1.01]" 
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Gửi link reset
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
