"use client";

import { Separator } from "@/components/ui/separator";
import { AIConfigForm } from "@/components/settings/ai-config-form";
import { useAIConfig } from "@/hooks/features/use-ai-config";
import { Loader2, Key } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AIKeysPage() {
  const { data: config, isLoading, isError } = useAIConfig();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Đang tải cấu hình AI...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        <h3 className="text-lg font-medium flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" />
          Quản lý API Keys
        </h3>
        <p className="text-sm text-muted-foreground">
          Thiết lập và quản lý các API Key Gemini của bạn.
        </p>
      </div>
      <Separator />

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Lỗi</AlertTitle>
          <AlertDescription>
            Không thể tải cấu hình AI. Vui lòng thử lại sau.
          </AlertDescription>
        </Alert>
      )}

      <AIConfigForm config={config} />
    </div>
  );
}
