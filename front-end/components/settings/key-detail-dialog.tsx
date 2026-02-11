import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, Calendar, ShieldCheck, Copy, ArrowRight, Layers, RefreshCw, Clock } from "lucide-react";
import { useUpdateAIKey, useSyncAIKeyModels, AIKey } from "@/hooks/features/use-ai-config";
import { toast } from "sonner";
import { ModelListDialog } from "./model-list-dialog";

const formSchema = z.object({
  label: z.string().optional(),
});

interface KeyDetailDialogProps {
  apiKey: AIKey | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function KeyDetailDialog({ apiKey, open, onOpenChange }: KeyDetailDialogProps) {
  const updateKey = useUpdateAIKey();
  const syncModels = useSyncAIKeyModels();
  const [showModels, setShowModels] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      label: "",
    },
    values: {
      label: apiKey?.label || "",
    },
  });



  if (!apiKey) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Chi tiết API Key</DialogTitle>
            <DialogDescription>
              Xem thông tin chi tiết và chỉnh sửa nhãn của API Key.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-6 pt-2">
              {/* Status & Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Ngày tạo</span>
                  <p className="text-sm font-medium">{format(apiKey.createdAt, "dd/MM/yyyy HH:mm")}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Trạng thái</span>
                  <p className={`text-sm font-medium ${apiKey.valid ? "text-green-600" : "text-destructive"}`}>
                    {apiKey.valid ? "Hoạt động" : "Không hợp lệ"}
                  </p>
                </div>
                {apiKey.lastSynced && (
                  <div className="space-y-1 col-span-2 pt-2 border-t border-border/40">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Clock className="h-3 w-3" /> Cập nhật models cuối</span>
                    <p className="text-sm font-medium">{format(apiKey.lastSynced, "dd/MM/yyyy HH:mm")}</p>
                  </div>
                )}
              </div>

              {/* Read-only Encrypted Key */}
              <div className="space-y-2">
                   <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Api Key (Encrypted)</Label>
                   <div className="relative flex items-center">
                      <div className="flex-1 p-2.5 bg-muted/50 rounded-md border border-border/50 font-mono text-xs text-muted-foreground break-all">
                          {apiKey.encryptedKey}
                      </div>
                      <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            if (apiKey?.encryptedKey) {
                                navigator.clipboard.writeText(apiKey.encryptedKey);
                                toast.success("Đã sao chép Encrypted Key");
                            }
                          }}
                          title="Sao chép"
                      >
                          <Copy className="h-4 w-4" />
                      </Button>
                   </div>
              </div>

              {/* Available Models Summary */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/20 border border-border/50">
                 <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                        <Layers className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-medium">Models khả dụng</p>
                        <p className="text-xs text-muted-foreground">{apiKey.availableModels?.length || 0} models được hỗ trợ</p>
                    </div>
                 </div>
                 <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2 text-xs h-8"
                    onClick={() => setShowModels(true)}
                    disabled={!apiKey.availableModels || apiKey.availableModels.length === 0}
                 >
                    Xem chi tiết <ArrowRight className="h-3 w-3" />
                 </Button>
              </div>

              {/* Sync Models Action */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-primary">Đồng bộ Models</p>
                    <p className="text-xs text-muted-foreground">Cập nhật danh sách model mới nhất từ AI Provider.</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2 text-xs h-8 border-primary/20 hover:bg-primary/10 hover:text-primary transition-colors"
                    onClick={() => syncModels.mutate(apiKey.id)}
                    disabled={syncModels.isPending}
                  >
                    {syncModels.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    {syncModels.isPending ? "Đang đồng bộ..." : "Đồng bộ ngay"}
                  </Button>
              </div>

              {/* Edit Label Form */}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(async (values) => {
                    if (!apiKey) return;
                    try {
                      await updateKey.mutateAsync({ keyId: apiKey.id, label: values.label });
                      onOpenChange(false);
                    } catch (error) {
                      // Error handled by mutation hook
                    }
                })} className="space-y-4 pt-4 border-t border-border/40">
                  <FormField
                    control={form.control}
                    name="label"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chỉnh sửa nhãn gợi nhớ</FormLabel>
                        <FormControl>
                          <Input placeholder="VD: Personal Key" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter className="pt-2">
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Đóng</Button>
                    <Button type="submit" disabled={updateKey.isPending}>
                      {updateKey.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Lưu thay đổi
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Nested Models Dialog */}
      {apiKey.availableModels && (
          <ModelListDialog 
            open={showModels} 
            onOpenChange={setShowModels} 
            models={apiKey.availableModels} 
          />
      )}
    </>
  );
}
