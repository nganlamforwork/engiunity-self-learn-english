"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Loader2, Eye, EyeOff, Calendar, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSetupAI, useAddAIKey, useUpdateAIKey, AIKey } from "@/hooks/features/use-ai-config";
import { GoogleApiKeyGuide } from "./google-api-guide";

const formSchema = z.object({
  apiKey: z.string().min(1, "API Key không được để trống").startsWith("AI", "API Key thường bắt đầu bằng 'AI'"),
  label: z.string().optional(),
});

interface AddKeyDialogProps {
  isFirstSetup?: boolean;
  editKey?: AIKey | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}

export function AddKeyDialog({ isFirstSetup = false, editKey, open: controlledOpen, onOpenChange: setControlledOpen, trigger }: AddKeyDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen;

  const setupAI = useSetupAI();
  const addKey = useAddAIKey();
  const updateKey = useUpdateAIKey();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      apiKey: "",
      label: "",
    },
  });

  // Reset form when opening or changing editKey
  useEffect(() => {
    if (open) {
      if (editKey) {
        form.reset({
          apiKey: editKey.encryptedKey.substring(0, 15) + "...", // Show partial encrypted key or placeholder
          label: editKey.label || "",
        });
      } else {
        form.reset({
          apiKey: "",
          label: "",
        });
      }
    }
  }, [open, editKey, form]);

  const isLoading = setupAI.isPending || addKey.isPending || updateKey.isPending;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (editKey) {
        await updateKey.mutateAsync({ keyId: editKey.id, label: values.label });
      } else if (isFirstSetup) {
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
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      {!trigger && !isControlled && (
        <DialogTrigger asChild>
          <Button size="sm" variant={isFirstSetup ? "default" : "outline"} className="gap-2">
            {isFirstSetup ? "Bắt đầu ngay" : <><Plus className="h-4 w-4" /> Thêm Key</>}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>{editKey ? "Chi tiết API Key" : "Thêm API Key mới"}</DialogTitle>
          <DialogDescription>
            {editKey ? "Xem thông tin và chỉnh sửa nhãn của API Key." : "Nhập Google AI Studio API Key của bạn để sử dụng các tính năng AI."}
          </DialogDescription>
        </DialogHeader>

        {editKey && (
          <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Ngày tạo</span>
              <p className="text-sm font-medium">{format(editKey.createdAt, "dd/MM/yyyy HH:mm")}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Trạng thái</span>
              <p className={`text-sm font-medium ${editKey.valid ? "text-green-600" : "text-destructive"}`}>
                {editKey.valid ? "Hoạt động" : "Không hợp lệ"}
              </p>
            </div>
          </div>
        )}

        {editKey && editKey.availableModels && editKey.availableModels.length > 0 && (
          <div className="mb-4">
             <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Models khả dụng</h4>
             <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
              {editKey.availableModels.map((model) => (
                <div key={model.name} className="flex flex-col p-2 rounded-md bg-muted/40 border border-border/50 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold">{model.displayName}</span>
                    <span className="text-[10px] text-muted-foreground bg-muted px-1 rounded">{model.version}</span>
                  </div>
                  <div className="flex gap-2 text-[10px] text-muted-foreground">
                    <span>Input: {(model.inputTokenLimit / 1000).toFixed(0)}k</span>
                    <span>Output: {(model.outputTokenLimit / 1000).toFixed(0)}k</span>
                  </div>
                </div>
              ))}
             </div>
          </div>
        )}

        {!editKey && (
          <div className="mb-4">
            <GoogleApiKeyGuide />
          </div>
        )}

        {!editKey && (
          <Alert variant="warning">
            <AlertDescription>
              API Key của bạn được mã hóa AES-256 trước khi lưu trữ. Chúng tôi không bao giờ chia sẻ key của bạn với bất kỳ ai.
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="apiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>API Key {editKey ? "(Chỉ đọc)" : <span className="text-destructive">*</span>}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder="AI..." 
                        type={showPassword && !editKey ? "text" : "password"} // Always masked if edit mode unless we want to allow unmasking (backend doesn't send full key back typically)
                        className="pr-10"
                        {...field} 
                        disabled={!!editKey}
                      />
                      {!editKey && (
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
                      )}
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
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editKey ? "Lưu thay đổi" : (isFirstSetup ? "Thiết lập" : "Thêm Key")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
