"use client";

import { AIConfig, useDeleteAIKey, useUpdateModelSelection, useUpdateRetryMode } from "@/hooks/features/use-ai-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KeyRound, Trash2, ShieldCheck, ShieldAlert, Cpu, Repeat, Info } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { AddKeyDialog } from "./add-key-dialog";

interface AIConfigFormProps {
  config?: AIConfig;
}

export function AIConfigForm({ config }: AIConfigFormProps) {
  const deleteKey = useDeleteAIKey();
  const updateModelMode = useUpdateModelSelection();
  const updateRetryMode = useUpdateRetryMode();

  const isMutating = deleteKey.isPending || updateModelMode.isPending || updateRetryMode.isPending;

  return (
    <div className="space-y-6">
      {/* API Keys List */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base uppercase tracking-wider text-muted-foreground font-bold">API Keys</CardTitle>
              <CardDescription>Cung cấp key từ Google AI Studio để sử dụng các tính năng.</CardDescription>
            </div>
            {config && config.apiKeys.length < 3 && config.apiKeys.length > 0 && (
              <AddKeyDialog />
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!config || config.apiKeys.length === 0 ? (
            <div className="p-8 text-center space-y-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in-50 duration-500">
                <KeyRound className="h-8 w-8 text-primary" />
              </div>
              
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-semibold text-lg">Thiết lập AI Assistant</h3>
                <p className="text-sm text-muted-foreground">
                  Để bắt đầu hành trình học tập thông minh, bạn cần kết nối tài khoản Google AI (Gemini).
                  Hoàn toàn miễn phí và bảo mật.
                </p>
              </div>


              <div className="pt-2">
                 <AddKeyDialog isFirstSetup />
              </div>

              <div className="flex justify-center gap-2 text-[10px] text-muted-foreground/70">
                <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Mã hóa chuẩn AES-256</span>
                <span>•</span>
                <span>Không chia sẻ dữ liệu</span>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {config.apiKeys.map((key) => (
                <div key={key.id} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${key.valid ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {key.valid ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{key.label || "Gemini Key"}</span>
                        {key.priority === 1 && <Badge variant="secondary" className="text-[10px] py-0 h-4">Ưu tiên</Badge>}
                      </div>
                      <code className="text-xs text-muted-foreground font-mono bg-muted/50 px-1 py-0.5 rounded">{key.maskedKey}</code>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                    onClick={() => deleteKey.mutate(key.id)}
                    disabled={isMutating}
                    title="Xóa Key"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Model & Retry Settings */}
      {config && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm">Chế độ chọn Model</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Select 
                  value={config.modelSelectionMode} 
                  onValueChange={(val) => updateModelMode.mutate({ mode: val, strictModeModel: config.strictModeModel })}
                  disabled={isMutating}
                >
                  <SelectTrigger className="w-full h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FLEXIBLE">Linh hoạt (Khuyên dùng)</SelectItem>
                    <SelectItem value="STRICT">Cố định (Một model cho tất cả)</SelectItem>
                    <SelectItem value="SMART_ROUTING">Tự động định hướng</SelectItem>
                  </SelectContent>
                </Select>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-xs">
                        <strong>Linh hoạt:</strong> Tự động chọn model tối ưu cho từng tính năng (Reading, Speaking, v.v.).<br/>
                        <strong>Cố định:</strong> Luôn sử dụng một model duy nhất bạn chọn.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              
              {config.modelSelectionMode === 'STRICT' && (
                <div className="pt-2 space-y-2 animate-in fade-in slide-in-from-top-1 duration-300">
                  <Label className="text-xs">Model mặc định</Label>
                  <Select 
                    value={config.strictModeModel || ""} 
                    onValueChange={(val) => updateModelMode.mutate({ mode: config.modelSelectionMode, strictModeModel: val })}
                    disabled={isMutating}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Chọn model..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gemini-1.5-flash-002">Gemini 1.5 Flash (Nhanh, Rẻ)</SelectItem>
                      <SelectItem value="gemini-1.5-pro-002">Gemini 1.5 Pro (Thông minh nhất)</SelectItem>
                      <SelectItem value="gemini-1.5-flash-8b">Gemini 1.5 Flash 8B (Tiết kiệm nhất)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm">Chế độ thử lại (Retry)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-xs font-medium">Tự động chuyển API Key</Label>
                  <p className="text-[10px] text-muted-foreground">Nếu Key hiện tại lỗi/hết hạn, tự dùng Key tiếp theo.</p>
                </div>
                <Switch 
                  checked={config.retryMode === 'RETRY_IN_ORDER'}
                  onCheckedChange={(checked) => updateRetryMode.mutate(checked ? 'RETRY_IN_ORDER' : 'FIRST_ONLY')}
                  disabled={isMutating || config.apiKeys.length <= 1}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
