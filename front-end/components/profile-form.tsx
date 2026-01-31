"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useUpdateProfile } from "@/hooks/features/use-user-profile";
import { useAuthStore } from "@/store/auth-store";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Tên phải có ít nhất 2 ký tự.",
  }),
  bio: z.string().max(160).optional(),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().optional(),
  addresses: z.string().optional(),
  avatarUrl: z.string().url({ message: "Vui lòng nhập URL hợp lệ." }).optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export function ProfileForm() {
  const { user } = useAuthStore();
  const { mutate: updateProfile, isPending: isLoading } = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user?.name || "",
      bio: user?.profile?.bio || "",
      phoneNumber: user?.profile?.phoneNumber || "",
      dateOfBirth: user?.profile?.dateOfBirth || "",
      addresses: user?.profile?.addresses || "",
      avatarUrl: user?.profile?.avatarUrl || "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        bio: user.profile?.bio || "",
        phoneNumber: user.profile?.phoneNumber || "",
        dateOfBirth: user.profile?.dateOfBirth || "",
        addresses: user.profile?.addresses || "",
        avatarUrl: user.profile?.avatarUrl || "",
      });
    }
  }, [user, form]);

  async function onSubmit(data: ProfileFormValues) {
    if (!user?.id) return;
    
    // Extract name and the rest as profile data
    const { name, ...profileData } = data;
    const payload = {
      name,
      profile: profileData,
    };
    
    try {
      updateProfile({ id: user.id, data: payload });
    } catch (error) {
      // Error handled in hook
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Họ và tên</FormLabel>
              <FormControl>
                <Input placeholder="Tên của bạn" {...field} />
              </FormControl>
              <FormDescription>
                Đây là tên hiển thị công khai của bạn.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tiểu sử</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Kể một chút về bản thân bạn"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Bạn có thể @nhắc đến người dùng khác và các tổ chức.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số điện thoại</FormLabel>
                <FormControl>
                  <Input placeholder="+84 ..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ngày sinh</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="addresses"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Địa chỉ</FormLabel>
              <FormControl>
                <Input placeholder="Địa chỉ của bạn" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="avatarUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL Ảnh đại diện</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/avatar.jpg" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang lưu...
            </>
          ) : (
            "Cập nhật hồ sơ"
          )}
        </Button>
      </form>
    </Form>
  );
}
