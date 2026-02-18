"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAddAIKey, useSetupAI } from "@/hooks/features/use-ai-config";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { GoogleApiKeyGuide } from "./google-api-guide";

const formSchema = z.object({
  apiKey: z.string().min(1, "API Key không được để trống").startsWith("AI", "API Key thường bắt đầu bằng 'AI'"),
  label: z.string().optional(),
});

interface AddKeyDialogProps {
  isFirstSetup?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddKeyDialog({ isFirstSetup = false, open: controlledOpen, onOpenChange: setControlledOpen }: AddKeyDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen !== undefined ? setControlledOpen : setInternalOpen;
  const [showPassword, setShowPassword] = useState(false);

  const setupAI = useSetupAI();
  const addKey = useAddAIKey();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      apiKey: "",
      label: "",
    },
  });

  const isLoading = setupAI.isPending || addKey.isPending;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (isFirstSetup) {
        await setupAI.mutateAsync({ apiKey: values.apiKey, label: values.label });
      } else {
        await addKey.mutateAsync({ apiKey: values.apiKey, label: values.label });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      // Error handled by mutation hook
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {controlledOpen === undefined && (
        <DialogTrigger asChild>
          <Button size="sm" variant={isFirstSetup ? "default" : "outline"} className="gap-2">
            {isFirstSetup ? "Bắt đầu ngay" : <><Plus className="h-4 w-4" /> Thêm Key</>}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Thêm API Key mới</DialogTitle>
          <DialogDescription>
            Nhập Google AI Studio API Key của bạn để sử dụng các tính năng AI.
          </DialogDescription>
        </DialogHeader>

        <div className="mb-4">
          <GoogleApiKeyGuide />
        </div>

        <Alert variant="warning">
          <AlertDescription>
            API Key của bạn được mã hóa AES-256 trước khi lưu trữ. Chúng tôi không bao giờ chia sẻ key của bạn với bất kỳ ai.
          </AlertDescription>
        </Alert>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="apiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>API Key <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder="AI..." 
                        type={showPassword ? "text" : "password"} 
                        className="pr-10"
                        {...field} 
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="sr-only">
                          {showPassword ? "Ẩn API Key" : "Hiện API Key"}
                        </span>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Label is optional and only shown for add mode (not initial setup) for simplicity, or we can include it always */}
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nhãn gợi nhớ (Tùy chọn)</FormLabel>
                  <FormControl>
                    <Input placeholder="VD: Personal Key" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Hủy</Button>
              <Button type="submit" isLoading={isLoading}>
                {isFirstSetup ? "Thiết lập" : "Thêm Key"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
